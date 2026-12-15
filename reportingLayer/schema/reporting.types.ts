/** A field name identifies the value and the label identifies its Excel column. */
export interface ExecutionReportingField {
    readonly field: string;
    readonly label: string;
    readonly order?: number;
    readonly type?: "hyperlink";
    readonly linkText?: string;
}

export interface SummarySectionDefinition {
    readonly section: string;
    readonly label: string;
    readonly fields: readonly { readonly field: string; readonly label: string }[];
}

export type SummaryLayoutConfiguration = readonly SummarySectionDefinition[];
