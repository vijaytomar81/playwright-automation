/** Excel appearance. Colors use #RRGGBB and font sizes are in points. */
export interface ReportingCellStyle {
    readonly backgroundColor?: string;
    readonly fontColor?: string;
    readonly fontName?: string;
    readonly fontSize?: number;
    readonly bold?: boolean;
    readonly italic?: boolean;
    readonly underline?: boolean;
}

export interface ReportingColumnStyle {
    readonly header?: ReportingCellStyle;
    readonly cell?: ReportingCellStyle;
}

export interface ReportingWorksheetStyle extends ReportingColumnStyle {
    /** Diagnostic column labels or evidence field IDs. */
    readonly columns?: Readonly<Record<string, ReportingColumnStyle>>;
}

export const reportingWorksheetNames = [
    "All",
    "Passed",
    "Failed",
    "Skipped",
    "Missing Reporting Fields",
    "Data Preparation",
    "Data Generation",
    "Data Validation Errors",
    "Data Validation Warnings",
    "Framework Errors",
    "Execution Errors",
    "Reporting Warnings"
] as const;
export type ReportingWorksheetName = (typeof reportingWorksheetNames)[number];

/** Worksheets that share a failure or warning header. */
export const worksheetHeaderCategories: Partial<
    Readonly<Record<ReportingWorksheetName, "failed" | "warning">>
> = {
    Failed: "failed",
    "Data Validation Errors": "failed",
    "Framework Errors": "failed",
    "Execution Errors": "failed",
    "Data Validation Warnings": "warning",
    "Reporting Warnings": "warning"
};

export interface ReportingStyles {
    readonly defaults: ReportingCellStyle;
    readonly title: ReportingCellStyle;
    readonly section: ReportingCellStyle;
    readonly label: ReportingCellStyle;
    readonly value: ReportingCellStyle;
    readonly header: ReportingCellStyle;
    readonly hyperlink: ReportingCellStyle;
    readonly worksheetHeaders?: Partial<Readonly<Record<"failed" | "warning", ReportingCellStyle>>>;
    readonly summaryTable: {
        readonly header: ReportingCellStyle;
        readonly neutral: ReportingCellStyle;
    };
    /** Optional Excel column widths. Omit a column to retain Excel's default width. */
    readonly summaryColumnWidths?: Partial<Readonly<Record<"A" | "B", number>>>;
    readonly summaryBorder?: {
        readonly color: string;
        readonly style: "thin" | "medium" | "thick" | "mediumDashed" | "dotted" | "double" | "hair";
    };
    readonly summarySections?: Readonly<Record<string, ReportingCellStyle>>;
    readonly summaryFields?: Readonly<
        Record<
            string,
            {
                readonly label?: ReportingCellStyle;
                readonly value?: ReportingCellStyle;
            }
        >
    >;
    readonly evidenceFields?: Readonly<Record<string, ReportingColumnStyle>>;
    readonly worksheets?: Partial<
        Readonly<Record<ReportingWorksheetName, ReportingWorksheetStyle>>
    >;
    readonly statuses?: Partial<
        Readonly<
            Record<
                "passed" | "flaky" | "failed" | "skipped" | "stable" | "unstable",
                ReportingCellStyle
            >
        >
    >;
}

/**
 * Edit these properties to change the appearance of generated workbooks.
 * Styles merge property by property. Defaults come first, followed by the
 * cell role, hyperlink or status, worksheet, evidence field and worksheet
 * column overrides. Shared worksheet header styles precede worksheet overrides.
 * Summary section and field overrides follow their roles.
 */
export const reportingStyles: ReportingStyles = {
    defaults: { fontName: "Calibri", fontSize: 11, fontColor: "#222222" },
    title: { backgroundColor: "#1F4E78", fontColor: "#FFFFFF", fontSize: 16, bold: true },
    section: { backgroundColor: "#5B7FAF", fontColor: "#FFFFFF", fontSize: 12, bold: true },
    label: { backgroundColor: "#E5EFF9", bold: true },
    value: {},
    header: { backgroundColor: "#25476A", fontColor: "#FFFFFF", bold: true },
    hyperlink: { fontColor: "#0563C1", underline: true },
    worksheetHeaders: {
        failed: { backgroundColor: "#BD3038", fontColor: "#FFFFFF", bold: true },
        warning: { backgroundColor: "#C65911", fontColor: "#FFFFFF", bold: true }
    },
    summaryTable: {
        header: { backgroundColor: "#D5E3EF", fontColor: "#25476A", bold: true },
        neutral: { backgroundColor: "#E7EDF1", fontColor: "#27384A", bold: true }
    },
    summaryBorder: { color: "#B9C8D7", style: "thin" },
    summarySections: {},
    summaryFields: {
        overallStatus: { value: { bold: true } }
    },
    summaryColumnWidths: {
        A: 35,
        B: 35
    },
    evidenceFields: {
        testCaseId: { cell: { bold: true } }
    },
    worksheets: {
        All: { header: { backgroundColor: "#25476A", fontColor: "#FFFFFF" } },
        Passed: { header: { backgroundColor: "#70AD47", fontColor: "#FFFFFF" } },
        Skipped: { header: { backgroundColor: "#806000", fontColor: "#FFFFFF" } },
        "Missing Reporting Fields": {
            header: { backgroundColor: "#60497A", fontColor: "#FFFFFF" }
        }
    },
    statuses: {
        passed: { backgroundColor: "#E2F0D9", fontColor: "#006100" },
        flaky: { backgroundColor: "#FFF2CC", fontColor: "#7F6000" },
        failed: { backgroundColor: "#FFC7CE", fontColor: "#9C0006" },
        skipped: { backgroundColor: "#FCE4D6", fontColor: "#843C0C" },
        stable: { backgroundColor: "#E2F0D9", fontColor: "#006100" },
        unstable: { backgroundColor: "#FFC7CE", fontColor: "#9C0006" }
    }
};
