export type DataDiscoveryLevel = "business" | "product" | "channel";

export type DataHierarchyValues = Readonly<
    Partial<Record<"business" | "brand" | "product" | "channel", string>>
>;

export interface DataWorkbookDiscoveryRule {
    readonly id: string;
    readonly when: DataHierarchyValues;
    /** One workbook per Business, per Brand/Product, or per Channel. */
    readonly workbookScope: DataDiscoveryLevel;
    /** Path below a configured data input root; supports hierarchy value tokens. */
    readonly workbookPath: string;
    /** Worksheet name for this hierarchy combination; supports hierarchy value tokens. */
    readonly worksheetName: string;
}

export interface DataWorkbookDiscoveryConfiguration {
    readonly defaultRuleId: string;
    readonly rules: readonly DataWorkbookDiscoveryRule[];
    readonly outputDataFileName: string;
}

export interface DataWorkbookTarget {
    readonly rule: DataWorkbookDiscoveryRule;
    readonly workbookPath: string;
    readonly channels: readonly string[];
}
