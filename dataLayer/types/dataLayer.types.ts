import type { DataMode } from "@config/execution/data.config";

export type { DataMode } from "@config/execution/data.config";

/**
 * Product field mappings are the Data Layer's source of truth for
 * generated JSON structure and canonical workbook field paths.
 */
export interface FieldMapping {
    readonly [jsonField: string]: string | FieldMapping;
}

/**
 * A collection in generated JSON, populated from indexed workbook rows.
 * Nested repeated groups represent collections owned by each parent record.
 */
export interface RepeatedGroup {
    readonly section: string;
    readonly countField: string;
    /** Optional Y/N control flag that requires at least one item when enabled. */
    readonly controlFlagField?: string;
    readonly fields: FieldMapping;
    /** Maximum supported collection size and number of entries shown in the template. */
    readonly templateCount: number;
    readonly repeatedGroups?: Readonly<Record<string, RepeatedGroup>>;
    /** Optional field/collection sequence for repeated-section template rows. */
    readonly templateOrder?: readonly string[];
}

export type SchemaGroupReference = `groups.${string}` | `repeatedGroups.${string}`;

/** Schema section membership used to compose a mode without changing JSON paths. */
export interface ProductDataGroups {
    readonly commonGroup: readonly SchemaGroupReference[];
    readonly policyGroup: Readonly<Record<DataMode, readonly SchemaGroupReference[]>>;
}

/** Product-specific schema consumed by template generation and JSON creation. */
export interface ProductSchema {
    readonly groups: FieldMapping;
    readonly repeatedGroups?: Readonly<Record<string, RepeatedGroup>>;
    readonly dataGroups: ProductDataGroups;
    /** Typed exceptions to the default string-valued product fields. */
    readonly fieldTypes?: Readonly<Record<string, "string" | "boolean" | "integer">>;
    /** Ordered top-level group and repeated-group references for template rows. */
    readonly templateOrder?: readonly string[];
}
