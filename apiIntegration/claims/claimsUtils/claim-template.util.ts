import type { ClaimsDeepPartial } from "../core/claims.types";

/** Clone a request template and deeply apply supplied test values. Arrays replace template arrays. */
export function mergeClaimTemplate<T>(template: T, overrides?: ClaimsDeepPartial<T>): T {
    if (overrides === undefined) {
        return structuredClone(template);
    }

    return mergeValue(template, overrides) as T;
}

function mergeValue(template: unknown, override: unknown): unknown {
    if (Array.isArray(override)) {
        return structuredClone(override);
    }

    if (isRecord(template) && isRecord(override)) {
        const merged: Record<string, unknown> = structuredClone(template);
        for (const [key, value] of Object.entries(override)) {
            merged[key] = key in merged ? mergeValue(merged[key], value) : structuredClone(value);
        }
        return merged;
    }

    return structuredClone(override);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
