import { HIERARCHY_PARAMETERS } from "@config/execution/execution.types";

import type {
    HierarchyConfiguration,
    HierarchyDefaults,
    HierarchyParameter,
    MandatoryHierarchyParameters
} from "@config/execution/execution.types";

import { FrameworkError } from "../errors/framework-error";

import { findCanonicalValue, resolveParameterInput } from "./parameter-utils";

import type {
    HierarchyCombination,
    RawHierarchyParameters,
    ResolvedHierarchyParameters,
    ResolvedHierarchyScope,
    ResolvedParameter
} from "./parameter.types";

/**
 * Hierarchy resolution input contract.
 */
export interface HierarchyResolutionOptions {
    readonly explicit: RawHierarchyParameters;
    readonly environment: RawHierarchyParameters;
    readonly defaults: HierarchyDefaults;
    readonly mandatory: MandatoryHierarchyParameters;
    readonly configuration: HierarchyConfiguration;
    readonly hierarchyRequired: boolean;
}

/**
 * Expand the configured hierarchy into supported combinations.
 */
export function buildHierarchyCombinations(
    configuration: HierarchyConfiguration
): readonly HierarchyCombination[] {
    const combinations: HierarchyCombination[] = [];

    for (const [business, brands] of Object.entries(configuration.businesses)) {
        for (const [brand, products] of Object.entries(brands)) {
            for (const [product, channels] of Object.entries(products)) {
                for (const channel of channels) {
                    combinations.push(
                        Object.freeze({
                            business,
                            brand,
                            product,
                            channel
                        })
                    );
                }
            }
        }
    }

    return Object.freeze(combinations);
}

/**
 * Obtain unique configured values for a hierarchy parameter.
 *
 * Channel groups are included when at least one of their
 * actual channels is available within the supplied scope.
 */
function getCandidates(
    parameter: HierarchyParameter,
    combinations: readonly HierarchyCombination[],
    configuration: HierarchyConfiguration
): readonly string[] {
    const values = new Set(combinations.map((combination) => combination[parameter]));

    if (parameter === "channel") {
        const actualChannels = new Set(values);

        for (const [group, channels] of Object.entries(configuration.channelGroups)) {
            if (channels.some((channel) => actualChannels.has(channel))) {
                values.add(group);
            }
        }
    }

    return [...values];
}

/**
 * Resolve the originating value according to parameter precedence.
 *
 * Mandatory parameters must originate from explicit or
 * environment inputs, never from configured defaults.
 */
function resolveInput(
    parameter: HierarchyParameter,
    options: HierarchyResolutionOptions
): ResolvedParameter<string> | undefined {
    const input = resolveParameterInput(
        options.explicit[parameter],
        options.environment[parameter]
    );

    if (input !== undefined) {
        return input;
    }

    if (options.hierarchyRequired && options.mandatory[parameter]) {
        throw new FrameworkError({
            category: "validation",
            code: "MISSING_HIERARCHY_PARAMETER",
            message: `Mandatory hierarchy parameter '${parameter}' is missing.`,
            details: { parameter }
        });
    }

    return resolveParameterInput(undefined, undefined, options.defaults[parameter]);
}

/**
 * Resolve a parameter against its globally supported values.
 */
function resolveCanonicalParameter(
    parameter: HierarchyParameter,
    input: ResolvedParameter<string>,
    combinations: readonly HierarchyCombination[],
    configuration: HierarchyConfiguration
): ResolvedParameter<string> {
    const supportedValues = getCandidates(parameter, combinations, configuration);

    const canonical = findCanonicalValue(input.value, supportedValues);

    if (canonical === undefined) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_HIERARCHY_PARAMETER",
            message:
                `Invalid ${parameter} selection. ` +
                `Supported values: ${supportedValues.join(", ")}.`,
            details: {
                parameter,
                source: input.source,
                supportedValues: supportedValues.join(", ")
            }
        });
    }

    return Object.freeze({
        value: canonical,
        source: input.source
    });
}

/**
 * Determine whether a combination matches a resolved parameter.
 */
function matchesParameter(
    combination: HierarchyCombination,
    parameter: HierarchyParameter,
    value: string,
    configuration: HierarchyConfiguration
): boolean {
    if (parameter === "channel" && Object.hasOwn(configuration.channelGroups, value)) {
        return configuration.channelGroups[value].includes(combination.channel);
    }

    return combination[parameter] === value;
}

/**
 * Validate hierarchy relationships and filter supported combinations.
 */
function filterCombinations(
    combinations: readonly HierarchyCombination[],
    parameters: ResolvedHierarchyParameters,
    configuration: HierarchyConfiguration
): readonly HierarchyCombination[] {
    let matching = combinations;

    for (const parameter of HIERARCHY_PARAMETERS) {
        const resolved = parameters[parameter];

        if (resolved === undefined) {
            continue;
        }

        const filtered = matching.filter((combination) =>
            matchesParameter(combination, parameter, resolved.value, configuration)
        );

        if (filtered.length === 0) {
            const alternatives = getCandidates(parameter, matching, configuration);

            const owners = combinations
                .filter((combination) =>
                    matchesParameter(combination, parameter, resolved.value, configuration)
                )
                .map((combination) =>
                    HIERARCHY_PARAMETERS.slice(0, HIERARCHY_PARAMETERS.indexOf(parameter) + 1)
                        .map((key) => combination[key])
                        .join(" / ")
                );

            const ownership = [...new Set(owners)].join("; ");

            throw new FrameworkError({
                category: "validation",
                code: "INVALID_HIERARCHY_RELATIONSHIP",
                message:
                    `Selected ${parameter} '${resolved.value}' ` +
                    `is incompatible with the selected hierarchy. ` +
                    `Valid alternatives: ${alternatives.join(", ")}. ` +
                    `Configured ownership: ${ownership}.`,
                details: {
                    parameter,
                    value: resolved.value,
                    validAlternatives: alternatives.join(", "),
                    configuredOwnership: ownership
                }
            });
        }

        matching = filtered;
    }

    return Object.freeze([...matching]);
}

/**
 * Resolve and validate the requested business hierarchy scope.
 *
 * Configuration defines supported combinations.
 * Optional omitted parameters do not restrict the scope.
 * Channel groups expand into actual configured channels.
 */
export function resolveHierarchy(options: HierarchyResolutionOptions): ResolvedHierarchyScope {
    const combinations = buildHierarchyCombinations(options.configuration);

    const parameters: Partial<Record<HierarchyParameter, ResolvedParameter<string>>> = {};

    for (const parameter of HIERARCHY_PARAMETERS) {
        const input = resolveInput(parameter, options);

        if (input === undefined) {
            continue;
        }

        parameters[parameter] = resolveCanonicalParameter(
            parameter,
            input,
            combinations,
            options.configuration
        );
    }

    const resolvedParameters = Object.freeze(parameters);

    return Object.freeze({
        parameters: resolvedParameters,
        combinations: filterCombinations(combinations, resolvedParameters, options.configuration)
    });
}
