import type {
    ClaimsDeepPartial,
    ClaimsTemplateField,
    ClaimsTemplateNode,
    MaterializedClaimsTemplate
} from "../core/claims.types";

/** Convert field descriptors into a plain API payload. Metadata never enters the request body. */
export function materializeClaimTemplate<T extends ClaimsTemplateNode>(
    template: T
): MaterializedClaimsTemplate<T> {
    if (isTemplateField(template)) {
        return structuredClone(template.value) as MaterializedClaimsTemplate<T>;
    }

    const materialized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(template)) {
        materialized[key] = materializeClaimTemplate(value as ClaimsTemplateNode);
    }
    return materialized as MaterializedClaimsTemplate<T>;
}

/** Materialize a product template, then deeply apply raw request-body overrides. */
export function mergeClaimTemplate<T extends ClaimsTemplateNode>(
    template: T,
    overrides?: ClaimsDeepPartial<MaterializedClaimsTemplate<T>>
): MaterializedClaimsTemplate<T> {
    return mergeClaimRequestBody(materializeClaimTemplate(template), overrides);
}

/** Deeply apply request-body data. Arrays replace the existing request array. */
export function mergeClaimRequestBody<T>(
    requestBody: T,
    overrides?: ClaimsDeepPartial<T>
): T {
    if (overrides === undefined) {
        return structuredClone(requestBody);
    }
    return mergeValue(requestBody, overrides) as T;
}

/** Read field-level update metadata as paths relative to the supplied claim object. */
export function getClaimTemplatePaths(
    template: ClaimsTemplateNode,
    metadata: "updateable" | "derivedFrom"
): readonly string[] {
    const paths: string[] = [];

    function visit(node: ClaimsTemplateNode, parentPath: string): void {
        if (isTemplateField(node)) {
            if (metadata === "updateable" && node.updateable === true && parentPath) {
                paths.push(parentPath);
            }
            if (metadata === "derivedFrom" && node.derivedFrom !== undefined && parentPath) {
                paths.push(parentPath);
            }
            return;
        }

        for (const [key, child] of Object.entries(node)) {
            visit(child as ClaimsTemplateNode, parentPath ? `${parentPath}.${key}` : key);
        }
    }

    visit(template, "");
    return paths;
}

/** Reject fields that are not marked updateable in the product template. */
export function assertAllowedClaimUpdateFields(
    updates: unknown,
    allowedPaths: readonly string[],
    product: string
): void {
    if (!isRecord(updates)) {
        throw new Error(`${product} claim updates must be an object of allowed fields.`);
    }

    const allowed = new Set(allowedPaths);
    const allowedFieldList = [...allowed].join(", ");
    const allowedPrefixes = new Set<string>();
    for (const path of allowed) {
        const parts = path.split(".");
        for (let index = 1; index < parts.length; index += 1) {
            allowedPrefixes.add(parts.slice(0, index).join("."));
        }
    }

    function validate(value: unknown, path: string): void {
        if (allowed.has(path)) {
            return;
        }
        if (!allowedPrefixes.has(path)) {
            throw new Error(
                `Unsupported ${product} claim update field: ${path}. ` +
                    `Allowed fields: ${allowedFieldList}.`
            );
        }
        if (!isRecord(value)) {
            throw new Error(`Expected an object for ${product} claim update field: ${path}.`);
        }
        for (const [key, child] of Object.entries(value)) {
            validate(child, `${path}.${key}`);
        }
    }

    for (const [key, value] of Object.entries(updates)) {
        validate(value, key);
    }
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

function isTemplateField(node: ClaimsTemplateNode): node is ClaimsTemplateField {
    return isRecord(node) && Object.prototype.hasOwnProperty.call(node, "value");
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
