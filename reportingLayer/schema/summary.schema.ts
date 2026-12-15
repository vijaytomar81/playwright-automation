/**
 * Summary sections and fields in worksheet display order.
 * Reorder the arrays to change the layout. Labels may be edited independently.
 */
export const summarySchema = [
    {
        section: "executionInformation",
        label: "Execution Information",
        fields: [
            { field: "runId", label: "Run ID" },
            { field: "environment", label: "Environment" },
            { field: "mode", label: "Mode" },
            { field: "approach", label: "Approach" },
            { field: "overallStatus", label: "Overall Status" }
        ]
    },
    {
        section: "executionTiming",
        label: "Execution Timing",
        fields: [
            { field: "duration", label: "Duration" },
            { field: "startedAt", label: "Started at" },
            { field: "finishedAt", label: "Finished at" }
        ]
    },
    {
        section: "runtimeDetails",
        label: "Runtime Details",
        fields: [
            { field: "machineName", label: "Machine Name" },
            { field: "user", label: "User" },
            { field: "device", label: "Device" }
        ]
    },
    {
        section: "browserDetails",
        label: "Browser Details",
        fields: [
            { field: "browser", label: "Browser" },
            { field: "browserChannel", label: "Browser Channel" },
            { field: "browserVersion", label: "Browser Version" },
            { field: "headless", label: "Headless" }
        ]
    },
    {
        section: "testExecutionSummary",
        label: "Test Execution Summary",
        fields: [
            { field: "totalTests", label: "Total Tests" },
            { field: "passed", label: "Passed" },
            { field: "flaky", label: "Flaky" },
            { field: "failed", label: "Failed" },
            { field: "skipped", label: "Skipped" },
            { field: "totalPassed", label: "Total Passed (Passed + Flaky)" }
        ]
    },
    {
        section: "reportPaths",
        label: "Report Paths",
        fields: [
            { field: "evidenceDirectory", label: "Evidence Directory" },
            { field: "playwrightReport", label: "Playwright Report" },
            { field: "allureReport", label: "Allure Report" }
        ]
    }
] as const;

for (const section of summarySchema) {
    for (const field of section.fields) Object.freeze(field);
    Object.freeze(section.fields);
    Object.freeze(section);
}
Object.freeze(summarySchema);

export type SummarySection = (typeof summarySchema)[number]["section"];
export type SummaryField = (typeof summarySchema)[number]["fields"][number]["field"];
export type SummaryData = Partial<Record<SummaryField, unknown>>;

/** Runtime identifiers derived from the schema. */
export const SummaryData = Object.fromEntries(
    summarySchema.flatMap(({ fields }) => fields.map(({ field }) => [field, field]))
) as { readonly [K in SummaryField]: K };
