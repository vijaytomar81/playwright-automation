import type { HierarchyConfiguration } from "@config/execution/execution.types";
import { FrameworkError } from "../errors/framework-error";
import { findCanonicalValue, resolveParameterInput } from "./parameter-utils";
import type {
    HierarchyCombination,
    RawHierarchyParameters,
    ResolvedHierarchyParameters,
    ResolvedHierarchyScope,
    ResolvedParameter
} from "./parameter.types";

export interface HierarchyResolutionOptions {
    readonly explicit: RawHierarchyParameters;
    readonly environment: RawHierarchyParameters;
    readonly defaults: Readonly<Record<string, string | undefined>>;
    readonly configuration: HierarchyConfiguration;
    readonly hierarchyRequired: boolean;
}

function invalidConfiguration(
    message: string,
    details?: Readonly<Record<string, string | number | boolean | null>>
): never {
    throw new FrameworkError({
        category: "configuration",
        code: "INVALID_HIERARCHY_CONFIGURATION",
        message,
        details
    });
}

function validateConfiguration(configuration: HierarchyConfiguration): void {
    if (
        !Array.isArray(configuration.levels) ||
        typeof configuration.groups !== "object" ||
        configuration.groups === null
    ) {
        invalidConfiguration("Hierarchy levels and groups must be configured as records.");
    }
    const names = configuration.levels.map(({ name }) => name);
    const reserved = new Set(["environment", "browser", "mode", "approach", "repeat"]);
    if (
        new Set(names).size !== names.length ||
        names.some((name) => !/^[A-Za-z][A-Za-z0-9_]*$/.test(name) || reserved.has(name))
    ) {
        invalidConfiguration("Hierarchy level names must be unique, portable parameter names.");
    }
    if (
        names.some(
            (name) =>
                typeof configuration.levels.find((level) => level.name === name)?.required !==
                "boolean"
        )
    ) {
        invalidConfiguration("Every hierarchy level must define a mandatory or optional policy.");
    }
    if (
        configuration.levels.some(
            ({ runIdentity }) =>
                runIdentity !== undefined &&
                !["include", "fallback", "exclude"].includes(runIdentity)
        )
    ) {
        invalidConfiguration("Hierarchy run identity roles must be include, fallback or exclude.");
    }
    if (
        configuration.levels.some(
            ({ runIdentityPlaceholder }) =>
                runIdentityPlaceholder !== undefined &&
                !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(runIdentityPlaceholder)
        )
    ) {
        invalidConfiguration("Hierarchy run identity placeholders must be portable path segments.");
    }
    for (const [level, groups] of Object.entries(configuration.groups)) {
        if (!names.includes(level))
            invalidConfiguration("A hierarchy group references an unknown level.", { level });
        for (const [group, values] of Object.entries(groups)) {
            if (!group || values.length === 0 || new Set(values).size !== values.length) {
                invalidConfiguration(
                    "Hierarchy groups must have unique names and non-empty values.",
                    { level, group }
                );
            }
        }
    }
}

function validateGroupValues(
    combinations: readonly HierarchyCombination[],
    config: HierarchyConfiguration
): void {
    for (const [level, groups] of Object.entries(config.groups)) {
        const values = new Set(
            combinations.map((combination) => combination[level]?.toLowerCase()).filter(Boolean)
        );
        for (const [group, members] of Object.entries(groups)) {
            if (
                values.has(group.toLowerCase()) ||
                members.some((member) => !values.has(member.toLowerCase()))
            ) {
                invalidConfiguration(
                    "Hierarchy groups must reference distinct canonical values at their configured level.",
                    { level, group }
                );
            }
        }
    }
}

/** Expand the nested hierarchy tree into canonical combinations. */
export function buildHierarchyCombinations(
    configuration: HierarchyConfiguration
): readonly HierarchyCombination[] {
    validateConfiguration(configuration);
    if (configuration.levels.length === 0) {
        if (Object.keys(configuration.tree).length !== 0)
            invalidConfiguration("A hierarchy-free configuration must have an empty tree.");
        return Object.freeze([Object.freeze({})]);
    }
    const combinations: HierarchyCombination[] = [];
    if (configuration.levels.length === 1) {
        const level = configuration.levels[0];
        if (Array.isArray(configuration.tree)) {
            for (const value of configuration.tree) {
                if (typeof value !== "string")
                    invalidConfiguration("Hierarchy values must be strings.", {
                        level: level.name
                    });
                combinations.push(Object.freeze({ [level.name]: value }));
            }
            if (combinations.length === 0)
                invalidConfiguration(
                    "The configured hierarchy must contain at least one canonical combination."
                );
            return Object.freeze(combinations);
        }
        for (const [value, descendants] of Object.entries(configuration.tree)) {
            if (
                !Array.isArray(descendants) ||
                descendants.some((item) => typeof item !== "string")
            ) {
                invalidConfiguration("The hierarchy tree depth does not match configured levels.", {
                    level: level.name
                });
            }
            combinations.push(Object.freeze({ [level.name]: value }));
        }
        if (combinations.length === 0)
            invalidConfiguration(
                "The configured hierarchy must contain at least one canonical combination."
            );
        validateGroupValues(combinations, configuration);
        return Object.freeze(combinations);
    }
    const visit = (node: unknown, depth: number, current: Record<string, string>): void => {
        const level = configuration.levels[depth];
        const last = depth === configuration.levels.length - 1;
        if (last) {
            if (!Array.isArray(node) || node.some((value) => typeof value !== "string")) {
                invalidConfiguration("The hierarchy tree depth does not match configured levels.", {
                    level: level.name
                });
            }
            for (const value of node)
                combinations.push(Object.freeze({ ...current, [level.name]: value }));
            return;
        }
        if (typeof node !== "object" || node === null || Array.isArray(node)) {
            invalidConfiguration("The hierarchy tree depth does not match configured levels.", {
                level: level.name
            });
        }
        for (const [value, child] of Object.entries(node))
            visit(child, depth + 1, { ...current, [level.name]: value });
    };
    visit(configuration.tree, 0, {});
    if (combinations.length === 0)
        invalidConfiguration(
            "The configured hierarchy must contain at least one canonical combination."
        );
    validateGroupValues(combinations, configuration);
    return Object.freeze(combinations);
}

function candidates(
    level: string,
    scope: readonly HierarchyCombination[],
    config: HierarchyConfiguration
): string[] {
    const values = new Set(
        scope
            .map((combination) => combination[level])
            .filter((value): value is string => value !== undefined)
    );
    for (const [group, members] of Object.entries(config.groups[level] ?? {})) {
        if (members.some((member) => values.has(member))) values.add(group);
    }
    return [...values];
}

function expandGroup(
    level: string,
    value: string,
    configuration: HierarchyConfiguration
): readonly string[] {
    return configuration.groups[level]?.[value] ?? [value];
}

function resolveInput(
    level: string,
    options: HierarchyResolutionOptions
): ResolvedParameter<string> | undefined {
    const input = resolveParameterInput(options.explicit[level], options.environment[level]);
    if (input) return input;
    const required = options.configuration.levels.find(({ name }) => name === level)?.required;
    if (options.hierarchyRequired && required) {
        throw new FrameworkError({
            category: "validation",
            code: "MISSING_HIERARCHY_PARAMETER",
            message: `Mandatory hierarchy parameter '${level}' is missing.`,
            details: { parameter: level }
        });
    }
    return resolveParameterInput(undefined, undefined, options.defaults[level]);
}

function matching(
    combination: HierarchyCombination,
    level: string,
    value: string,
    configuration: HierarchyConfiguration
): boolean {
    return expandGroup(level, value, configuration).includes(combination[level]);
}

function resolveCanonical(
    level: string,
    input: ResolvedParameter<string>,
    combinations: readonly HierarchyCombination[],
    configuration: HierarchyConfiguration
): ResolvedParameter<string> {
    const available = candidates(level, combinations, configuration);
    const value = findCanonicalValue(input.value, available);
    if (value === undefined) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_HIERARCHY_PARAMETER",
            message: `Invalid ${level} selection. Supported values: ${available.join(", ")}.`,
            details: {
                parameter: level,
                source: input.source,
                supportedValues: available.join(", ")
            }
        });
    }
    return Object.freeze({ value, source: input.source });
}

function filterCombinations(
    combinations: readonly HierarchyCombination[],
    parameters: ResolvedHierarchyParameters,
    configuration: HierarchyConfiguration
): readonly HierarchyCombination[] {
    let remaining = combinations;
    for (const level of configuration.levels) {
        const selected = parameters[level.name];
        if (!selected) continue;
        const filtered = remaining.filter((combination) =>
            matching(combination, level.name, selected.value, configuration)
        );
        if (filtered.length === 0) {
            const alternatives = candidates(level.name, remaining, configuration);
            const levelIndex = configuration.levels.findIndex(({ name }) => name === level.name);
            const ownership = [
                ...new Set(
                    combinations
                        .filter((combination) =>
                            matching(combination, level.name, selected.value, configuration)
                        )
                        .map((combination) =>
                            configuration.levels
                                .slice(0, levelIndex + 1)
                                .map(({ name }) => combination[name])
                                .join(" / ")
                        )
                )
            ].join("; ");
            throw new FrameworkError({
                category: "validation",
                code: "INVALID_HIERARCHY_RELATIONSHIP",
                message:
                    `Selected ${level.name} '${selected.value}' is incompatible with the selected hierarchy. ` +
                    `Valid alternatives: ${alternatives.join(", ")}. Configured ownership: ${ownership}.`,
                details: {
                    parameter: level.name,
                    value: selected.value,
                    validAlternatives: alternatives.join(", "),
                    configuredOwnership: ownership
                }
            });
        }
        remaining = filtered;
    }
    return Object.freeze([...remaining]);
}

/** Resolve inputs using configured level order and canonical relationships. */
export function resolveHierarchy(options: HierarchyResolutionOptions): ResolvedHierarchyScope {
    const combinations = buildHierarchyCombinations(options.configuration);
    const parameters: Record<string, ResolvedParameter<string>> = {};
    for (const { name } of options.configuration.levels) {
        const input = resolveInput(name, options);
        if (input)
            parameters[name] = resolveCanonical(name, input, combinations, options.configuration);
    }
    const resolved = Object.freeze(parameters);
    return Object.freeze({
        levels: Object.freeze(options.configuration.levels.map(({ name }) => name)),
        parameters: resolved,
        combinations: filterCombinations(combinations, resolved, options.configuration)
    });
}
