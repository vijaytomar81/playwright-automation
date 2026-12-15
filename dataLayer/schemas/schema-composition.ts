import type { DataMode, ProductSchema } from "../types/dataLayer.types";

/** Return the shared fields plus the policy representation selected for a mode. */
export function selectSchemaForMode(schema: ProductSchema, mode: DataMode): ProductSchema {
    const references = new Set<string>([
        ...schema.dataGroups.commonGroup,
        ...schema.dataGroups.policyGroup[mode]
    ]);
    const groups = Object.fromEntries(
        Object.entries(schema.groups).filter(([name]) => references.has(`groups.${name}`))
    );
    const repeatedGroups = Object.fromEntries(
        Object.entries(schema.repeatedGroups ?? {}).filter(([name]) =>
            references.has(`repeatedGroups.${name}`)
        )
    );
    const templateOrder = (schema.templateOrder ?? []).filter(
        (reference) =>
            references.has(reference) ||
            [...references].some((selected) => reference.startsWith(`${selected}.`))
    );
    const fieldTypes = Object.fromEntries(
        Object.entries(schema.fieldTypes ?? {}).filter(([fieldPath]) =>
            references.has(`groups.${fieldPath.split(".")[0]}`)
        )
    );

    return Object.freeze({
        ...schema,
        groups: Object.freeze(groups),
        repeatedGroups: Object.freeze(repeatedGroups),
        templateOrder: Object.freeze(templateOrder),
        fieldTypes: Object.freeze(fieldTypes)
    });
}
