/** Split a canonical dotted schema path into business-facing labels. */
export function schemaPathLabels(sourcePath: string): {
    readonly businessArea: string;
    readonly field: string;
} {
    const parts = sourcePath.split(".").map(humanizeSegment);
    const field = parts.pop();

    if (!field || parts.length === 0) {
        throw new Error(`Schema field path must include a business area and field: ${sourcePath}`);
    }

    return Object.freeze({
        businessArea: parts.join(" / "),
        field
    });
}

function humanizeSegment(segment: string): string {
    const words = segment
        .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/([A-Za-z])([0-9])/g, "$1 $2")
        .replace(/([0-9])([A-Za-z])/g, "$1 $2")
        .trim();
    return words.charAt(0).toUpperCase() + words.slice(1);
}
