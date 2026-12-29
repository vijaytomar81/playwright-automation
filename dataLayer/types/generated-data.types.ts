export interface DataContext {
    readonly business: string;
    readonly brand: string;
    readonly product: string;
}

export interface GeneratedTestInfo {
    readonly [key: string]: unknown;
    readonly channel: string;
    /** Optional execution controls. Framework defaults apply when omitted. */
    readonly browser?: string;
    readonly executionFlag?: boolean;
    readonly executionCount?: number;
}

export interface GeneratedTestCase {
    readonly testCaseId: string;
    readonly testMetaData: GeneratedTestMetadata;
    readonly testInfo: GeneratedTestInfo;
    readonly data: Readonly<Record<string, unknown>>;
}

/** Source location metadata generated from the workbook and case column. */
export interface GeneratedTestMetadata {
    readonly workbookPath: string;
    readonly worksheetName: string;
    /** Excel column letter, such as D or AA. */
    readonly columnLetter: string;
    /** Original case ID from the Excel column heading, without channel prefix. */
    readonly CaseId: string;
}

export interface GeneratedDataFile {
    readonly schemaVersion: 1;
    readonly context: DataContext;
    /** Number of case records included in this channel-specific document. */
    readonly totalTestCase: number;
    readonly testCases: readonly GeneratedTestCase[];
}
