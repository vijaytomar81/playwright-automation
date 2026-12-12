import path from "node:path";

import { dataWorkbookDiscoveryConfig } from "../config/data-workbook-discovery.config";
import type {
    DataHierarchyValues,
    DataWorkbookDiscoveryConfiguration,
    DataWorkbookDiscoveryRule,
    DataWorkbookTarget
} from "../types/data-discovery.types";

export interface ProductDataScope {
    readonly business: string;
    readonly brand: string;
    readonly product: string;
    readonly channels: readonly string[];
}

/** Resolve the most specific discovery rule matching a hierarchy combination. */
export function resolveDataWorkbookRule(
    scope: ProductDataScope,
    channel: string,
    configuration: DataWorkbookDiscoveryConfiguration = dataWorkbookDiscoveryConfig
): DataWorkbookDiscoveryRule {
    const values: DataHierarchyValues = { ...scope, channel };
    const matches = configuration.rules.filter((rule) =>
        Object.entries(rule.when).every(([level, expected]) => {
            const actual = values[level as keyof DataHierarchyValues];
            return actual?.toLowerCase() === expected.toLowerCase();
        })
    );
    const mostSpecific = Math.max(-1, ...matches.map(({ when }) => Object.keys(when).length));
    const selected = matches.filter(({ when }) => Object.keys(when).length === mostSpecific);
    if (selected.length > 1) {
        throw new Error(
            `Data workbook discovery rules are ambiguous for ${scope.business}/${scope.brand}/${scope.product}/${channel}: ${selected.map(({ id }) => id).join(", ")}.`
        );
    }
    if (selected.length === 1) {
        validateRuleShape(selected[0]);
        return selected[0];
    }

    const fallback = configuration.rules.find(({ id }) => id === configuration.defaultRuleId);
    if (!fallback) {
        throw new Error(
            `The default data workbook discovery rule '${configuration.defaultRuleId}' is not configured.`
        );
    }
    validateRuleShape(fallback);
    return fallback;
}

function validateRuleShape(rule: DataWorkbookDiscoveryRule): void {
    const pathTokens = tokensIn(rule.workbookPath);
    const requiredPathTokens: Readonly<
        Record<DataWorkbookDiscoveryRule["workbookScope"], string[]>
    > = {
        business: ["business"],
        product: ["business", "brand", "product"],
        channel: ["business", "brand", "product", "channel"]
    };
    const forbiddenPathTokens: Readonly<
        Record<DataWorkbookDiscoveryRule["workbookScope"], string[]>
    > = {
        business: ["brand", "product", "channel"],
        product: ["channel"],
        channel: []
    };
    const missing = requiredPathTokens[rule.workbookScope].filter(
        (token) => !pathTokens.has(token)
    );
    const unexpected = forbiddenPathTokens[rule.workbookScope].filter((token) =>
        pathTokens.has(token)
    );
    if (missing.length || unexpected.length) {
        throw new Error(
            `Data workbook rule '${rule.id}' has a path inconsistent with its '${rule.workbookScope}' scope. Missing tokens: ${missing.join(", ") || "none"}; unsupported tokens: ${unexpected.join(", ") || "none"}.`
        );
    }

    const worksheetTokens = tokensIn(rule.worksheetName);
    const requiredWorksheetTokens =
        rule.workbookScope === "business"
            ? ["brand"]
            : rule.workbookScope === "product"
              ? ["channel"]
              : [];
    const missingWorksheetTokens = requiredWorksheetTokens.filter(
        (token) => !worksheetTokens.has(token)
    );
    if (missingWorksheetTokens.length) {
        throw new Error(
            `Data workbook rule '${rule.id}' must identify ${missingWorksheetTokens.join(", ")} in its worksheet name.`
        );
    }
}

function tokensIn(value: string): ReadonlySet<string> {
    return new Set([...value.matchAll(/\{([^}]+)\}/g)].map(([, token]) => token));
}

/** Resolve workbook paths and group channels that share one physical workbook. */
export function resolveDataWorkbookTargets(
    inputRoot: string,
    scope: ProductDataScope,
    channels: readonly string[] = scope.channels,
    configuration: DataWorkbookDiscoveryConfiguration = dataWorkbookDiscoveryConfig
): readonly DataWorkbookTarget[] {
    const grouped = new Map<
        string,
        { rule: DataWorkbookDiscoveryRule; workbookPath: string; channels: string[] }
    >();
    for (const channel of channels) {
        const rule = resolveDataWorkbookRule(scope, channel, configuration);
        const workbookPath = path.resolve(
            inputRoot,
            renderDataPath(rule.workbookPath, { ...scope, channel })
        );
        const key = `${rule.id}\u0000${workbookPath}`;
        const target = grouped.get(key) ?? { rule, workbookPath, channels: [] };
        target.channels.push(channel);
        grouped.set(key, target);
    }
    return Object.freeze(
        [...grouped.values()].map(({ rule, workbookPath, channels: targetChannels }) =>
            Object.freeze({
                rule,
                workbookPath,
                channels: Object.freeze(targetChannels)
            })
        )
    );
}

/** Ensure each physical workbook worksheet maps to only one hierarchy channel. */
export function validateDataWorksheetNameCollisions(
    inputRoot: string,
    scopes: readonly ProductDataScope[],
    configuration: DataWorkbookDiscoveryConfiguration = dataWorkbookDiscoveryConfig
): void {
    const worksheetOwners = new Map<string, string>();
    for (const scope of scopes) {
        for (const channel of scope.channels) {
            const rule = resolveDataWorkbookRule(scope, channel, configuration);
            const workbookPath = path
                .resolve(inputRoot, renderDataPath(rule.workbookPath, { ...scope, channel }))
                .toLowerCase();
            const worksheetName = resolveDataWorksheetName(rule, scope, channel).trim();
            if (!worksheetName) {
                throw new Error(
                    `Data workbook rule '${rule.id}' resolves to an empty worksheet name for ${scope.business}/${scope.brand}/${scope.product}/${channel}.`
                );
            }
            const key = `${workbookPath}\u0000${worksheetName.toLowerCase()}`;
            const owner = `${scope.business}/${scope.brand}/${scope.product}/${channel}`;
            const existingOwner = worksheetOwners.get(key);
            if (existingOwner && existingOwner !== owner) {
                throw new Error(
                    `Data worksheet name collision in '${workbookPath}': '${worksheetName}' maps to both ${existingOwner} and ${owner}. Use a worksheet name that distinguishes the hierarchy combinations sharing this workbook.`
                );
            }
            worksheetOwners.set(key, owner);
        }
    }
}

/** Resolve the worksheet name for a target workbook and channel. */
export function resolveDataWorksheetName(
    rule: DataWorkbookDiscoveryRule,
    scope: ProductDataScope,
    channel: string
): string {
    return renderDataPath(rule.worksheetName, { ...scope, channel });
}

export function renderDataPath(value: string, values: DataHierarchyValues): string {
    return value.replace(/\{([^}]+)\}/g, (_match, key: string) => {
        const resolved = values[key as keyof DataHierarchyValues];
        if (!resolved) throw new Error(`Unknown or empty data discovery value '${key}'.`);
        return resolved;
    });
}
