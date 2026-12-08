import type { ResolvedParameter } from "./parameter.types";

/**
 * Resolve the originating parameter value.
 *
 * Precedence:
 * Explicit input -> Environment input -> Configured default.
 *
 * Empty and whitespace-only inputs remain supplied values.
 * Domain-specific validation determines their validity.
 */
export function resolveParameterInput(
    explicit?: string,
    environment?: string,
    fallback?: string
): ResolvedParameter<string> | undefined {
    if (explicit !== undefined) {
        return Object.freeze({
            value: explicit,
            source: "explicit"
        });
    }

    if (environment !== undefined) {
        return Object.freeze({
            value: environment,
            source: "environment"
        });
    }

    if (fallback !== undefined) {
        return Object.freeze({
            value: fallback,
            source: "default"
        });
    }

    return undefined;
}

/**
 * Normalize a parameter value for case-insensitive comparison.
 */
function normalize(value: string): string {
    return value.trim().toLowerCase();
}

/**
 * Find the canonical configured value.
 *
 * Preserves the configured spelling and the candidate type.
 */
export function findCanonicalValue<T extends string>(
    value: string,
    candidates: readonly T[]
): T | undefined {
    const normalized = normalize(value);

    return candidates.find((candidate) => normalize(candidate) === normalized);
}
