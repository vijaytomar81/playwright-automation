/**
 * Normalize a schema or workbook path for case-insensitive field matching.
 *
 * Business labels may use spaces and slash separators, schema paths may use
 * dots, and repeated workbook sections may carry an item number. These forms
 * compare equally while the returned value remains suitable as a map key.
 */
export function normalizeFieldPath(path: string | readonly string[]): string {
    const segments = Array.isArray(path) ? path : [path];

    return segments
        .flatMap((segment) => segment.split(/[/.]/))
        .map((segment) =>
            segment
                .trim()
                .replace(/\[\d+\]/g, "")
                .replace(/\s*\d+$/, "")
        )
        .join("")
        .replace(/[^a-zA-Z0-9]/g, "")
        .toLowerCase();
}

/** Join the two business-facing workbook descriptor columns. */
export function workbookFieldPath(businessArea: string, field: string): string {
    return normalizeFieldPath([businessArea, field]);
}
