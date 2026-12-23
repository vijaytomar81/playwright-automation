export function assertRequiredClaimValues(values: Readonly<Record<string, string>>): void {
    const missing = Object.entries(values)
        .filter(([, value]) => !value.trim())
        .map(([field]) => field);

    if (missing.length > 0) {
        throw new Error(`Claim creation requires values for: ${missing.join(", ")}.`);
    }
}

export function assertClaimUpdateHasValues(updates: unknown, product: string): void {
    if (!hasProvidedValue(updates)) {
        throw new Error(`${product} claim update requires at least one field with a value.`);
    }
}

function hasProvidedValue(value: unknown): boolean {
    if (typeof value === "string") {
        return value.trim().length > 0;
    }
    if (value === null || typeof value === "number" || typeof value === "boolean") {
        return true;
    }
    if (Array.isArray(value)) {
        return value.some(hasProvidedValue);
    }
    if (typeof value === "object" && value !== null) {
        return Object.values(value).some(hasProvidedValue);
    }
    return false;
}
