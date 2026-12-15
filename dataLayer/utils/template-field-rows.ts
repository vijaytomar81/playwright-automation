import type { FieldMapping, ProductSchema, RepeatedGroup } from "../types/dataLayer.types";
import type { DataMode } from "../types/dataLayer.types";
import { dataConfig } from "@config/execution/data.config";
import { schemaPathLabels } from "./schema-labels";
import { selectSchemaForMode } from "../schemas/schema-composition";

export interface TemplateFieldRow {
    readonly businessArea: string;
    readonly field: string;
    readonly schemaPath: string;
}

/** Flatten a product schema into the human-facing rows for its workbook. */
export function createTemplateFieldRows(
    sourceSchema: ProductSchema,
    mode: DataMode = dataConfig.defaultDataMode
): readonly TemplateFieldRow[] {
    const schema = selectSchemaForMode(sourceSchema, mode);
    const order = schema.templateOrder ?? defaultTemplateOrder(schema);
    validateTemplateOrder(schema, order);
    const rows: TemplateFieldRow[] = [];

    for (const reference of order) {
        if (reference.startsWith("groups.")) {
            const group = resolveGroupReference(schema, reference);
            if (typeof group === "string") rows.push(toTemplateRow(group));
            else rows.push(...flattenFields(group));
        } else {
            const name = reference.slice("repeatedGroups.".length);
            const repeatedGroup = schema.repeatedGroups?.[name];
            if (repeatedGroup) rows.push(...flattenRepeatedGroup(name, repeatedGroup, ""));
        }
    }

    return Object.freeze(rows);
}

function defaultTemplateOrder(schema: ProductSchema): readonly string[] {
    return [
        ...Object.keys(schema.groups).map((name) => `groups.${name}`),
        ...Object.keys(schema.repeatedGroups ?? {}).map((name) => `repeatedGroups.${name}`)
    ];
}

function validateTemplateOrder(schema: ProductSchema, order: readonly string[]): void {
    if (new Set(order).size !== order.length) {
        throw new Error("Template order must not contain duplicate schema references.");
    }

    const expectedGroupValues = collectMappingValues(schema.groups);
    const orderedGroupValues = order
        .filter((reference) => reference.startsWith("groups."))
        .flatMap((reference) => collectMappingValues(resolveGroupReference(schema, reference)));
    if (!sameValues(expectedGroupValues, orderedGroupValues)) {
        throw new Error("Template order must include every schema group field exactly once.");
    }

    const expectedRepeatedNames = Object.keys(schema.repeatedGroups ?? {}).sort();
    const orderedRepeatedNames = order
        .filter((reference) => reference.startsWith("repeatedGroups."))
        .map((reference) => reference.slice("repeatedGroups.".length))
        .sort();
    if (!sameValues(expectedRepeatedNames, orderedRepeatedNames)) {
        throw new Error("Template order must include each top-level repeated group exactly once.");
    }
    if (
        order.some(
            (reference) =>
                !reference.startsWith("groups.") && !reference.startsWith("repeatedGroups.")
        )
    ) {
        throw new Error("Template order contains an invalid schema reference.");
    }
}

function resolveGroupReference(schema: ProductSchema, reference: string): string | FieldMapping {
    let value: string | FieldMapping = schema.groups;
    for (const segment of reference.slice("groups.".length).split(".")) {
        if (typeof value === "string" || value[segment] === undefined) {
            throw new Error(`Unknown schema group reference '${reference}'.`);
        }
        value = value[segment];
    }
    return value;
}

function collectMappingValues(mapping: string | FieldMapping): string[] {
    if (typeof mapping === "string") return [mapping];
    return Object.values(mapping).flatMap((value) => collectMappingValues(value));
}

function sameValues(left: readonly string[], right: readonly string[]): boolean {
    return (
        left.length === right.length &&
        [...left].sort().every((value, index) => value === [...right].sort()[index])
    );
}

function flattenFields(mapping: FieldMapping): TemplateFieldRow[] {
    const rows: TemplateFieldRow[] = [];

    for (const value of Object.values(mapping)) {
        if (typeof value === "string") {
            rows.push(toTemplateRow(value));
        } else {
            rows.push(...flattenFields(value));
        }
    }

    return rows;
}

function flattenRepeatedGroup(
    name: string,
    group: RepeatedGroup,
    parentPath: string
): TemplateFieldRow[] {
    const count = group.templateCount;
    if (!Number.isInteger(count) || count < 1) {
        throw new Error(`Repeated group '${name}' templateCount must be a positive integer.`);
    }

    const rows: TemplateFieldRow[] = [];
    for (let index = 1; index <= count; index += 1) {
        const path = indexedSection(parentPath, group.section, index);
        const order = group.templateOrder ?? defaultRepeatedGroupOrder(group);
        validateRepeatedGroupOrder(name, group, order);

        for (const reference of order) {
            const [kind, childName] = reference.split(".", 2);
            if (kind === "fields") {
                const fields = resolveRepeatedFields(group.fields, reference);
                if (typeof fields === "string") rows.push(toTemplateRow(`${path}.${fields}`));
                else rows.push(...flattenRepeatedFields(fields, path));
            } else {
                const child = group.repeatedGroups?.[childName];
                if (child) rows.push(...flattenRepeatedGroup(`${name}.${childName}`, child, path));
            }
        }
    }
    return rows;
}

function defaultRepeatedGroupOrder(group: RepeatedGroup): readonly string[] {
    return [
        ...Object.keys(group.fields).map((name) => `fields.${name}`),
        ...Object.keys(group.repeatedGroups ?? {}).map((name) => `repeatedGroups.${name}`)
    ];
}

function validateRepeatedGroupOrder(
    name: string,
    group: RepeatedGroup,
    order: readonly string[]
): void {
    if (new Set(order).size !== order.length) {
        throw new Error(`Repeated group '${name}' templateOrder contains duplicate references.`);
    }
    const expectedFields = collectMappingValues(group.fields);
    const orderedFields = order
        .filter((reference) => reference.startsWith("fields."))
        .flatMap((reference) =>
            collectMappingValues(resolveRepeatedFields(group.fields, reference))
        );
    if (!sameValues(expectedFields, orderedFields)) {
        throw new Error(
            `Repeated group '${name}' templateOrder must include every field exactly once.`
        );
    }
    const expectedGroups = Object.keys(group.repeatedGroups ?? {}).sort();
    const orderedGroups = order
        .filter((reference) => reference.startsWith("repeatedGroups."))
        .map((reference) => reference.slice("repeatedGroups.".length))
        .sort();
    if (!sameValues(expectedGroups, orderedGroups)) {
        throw new Error(
            `Repeated group '${name}' templateOrder must include every child group once.`
        );
    }
}

function resolveRepeatedFields(mapping: FieldMapping, reference: string): string | FieldMapping {
    let value: string | FieldMapping = mapping;
    for (const segment of reference.slice("fields.".length).split(".")) {
        if (typeof value === "string" || value[segment] === undefined) {
            throw new Error(`Unknown repeated field reference '${reference}'.`);
        }
        value = value[segment];
    }
    return value;
}

function flattenRepeatedFields(mapping: FieldMapping, parentPath: string): TemplateFieldRow[] {
    const rows: TemplateFieldRow[] = [];

    for (const value of Object.values(mapping)) {
        if (typeof value === "string") {
            rows.push(toTemplateRow(`${parentPath}.${value}`));
        } else {
            rows.push(...flattenRepeatedFields(value, parentPath));
        }
    }

    return rows;
}

function indexedSection(parentPath: string, section: string, index: number): string {
    const fullPath = [parentPath, section].filter(Boolean).join(".");
    const lastSeparator = fullPath.lastIndexOf(".");
    return `${fullPath.slice(0, lastSeparator + 1)}${fullPath.slice(lastSeparator + 1)}${index}`;
}

function toTemplateRow(schemaPath: string): TemplateFieldRow {
    return Object.freeze({ schemaPath, ...schemaPathLabels(schemaPath) });
}
