/** Controls whether diagnostic details are added to generated Excel workbooks. */
export interface WorkbookDiagnosticsConfiguration {
    readonly includeDataGenerationLogs: boolean;
    readonly includeFrameworkLogs: boolean;
}

export const workbookDiagnosticsConfig: WorkbookDiagnosticsConfiguration = Object.freeze({
    includeDataGenerationLogs: true,
    includeFrameworkLogs: true
});
