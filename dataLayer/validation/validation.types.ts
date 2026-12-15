export type DataValidationCategory =
    | "workbook-structure"
    | "schema-matching"
    | "case-values"
    | "json-structure"
    | "hierarchy-compatibility";

export type DataIssueSeverity = "error" | "warning";

export interface DataValidationRelatedLocation {
    readonly sheetName?: string;
    readonly caseId?: string;
    readonly cellAddress?: string;
    readonly columnLetter?: string;
}

/** Safe, actionable workbook or JSON diagnostic without cell contents. */
export interface DataValidationIssue {
    readonly category: DataValidationCategory;
    readonly code: string;
    readonly severity: DataIssueSeverity;
    readonly message: string;
    readonly sheetName?: string;
    readonly caseId?: string;
    readonly rowNumber?: number;
    readonly cellAddress?: string;
    readonly columnLetter?: string;
    readonly workbookPath?: string;
    readonly business?: string;
    readonly brand?: string;
    readonly product?: string;
    readonly channel?: string;
    readonly dataMode?: string;
    readonly expectedChannels?: readonly string[];
    readonly schemaPath?: string;
    /** Case-level locations summarized by a channel or document diagnostic. */
    readonly relatedLocations?: readonly DataValidationRelatedLocation[];
    /** Case-level validation issues may exclude a record; ID suffix warnings do not. */
    readonly excludesCase?: boolean;
}

export interface DataValidationReport {
    readonly issues: readonly DataValidationIssue[];
    readonly validCaseIds: readonly string[];
    readonly excludedCaseIds: readonly string[];
    readonly hasBlockingErrors: boolean;
}

export function createValidationReport(
    issues: readonly DataValidationIssue[],
    validCaseIds: readonly string[] = [],
    excludedCaseIds: readonly string[] = []
): DataValidationReport {
    return Object.freeze({
        issues: Object.freeze([...issues]),
        validCaseIds: Object.freeze([...validCaseIds]),
        excludedCaseIds: Object.freeze([...excludedCaseIds]),
        hasBlockingErrors: issues.some((issue) => issue.severity === "error")
    });
}
