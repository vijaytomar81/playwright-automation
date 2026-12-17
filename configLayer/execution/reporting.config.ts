import type { ReportingConfiguration } from "./execution.types";

export const REPORT_STAGING_DIRECTORY = "report-staging";

/** Report paths and generic run identity formatting for this consumer. */
export const reportingConfig: ReportingConfiguration = Object.freeze({
    reportRoot: "reports",
    retentionDays: 5,
    unspecifiedValue: "ALL",
    destinations: Object.freeze({
        frameworkErrors: Object.freeze({
            path: `${REPORT_STAGING_DIRECTORY}/framework-logs.json`,
            type: "file"
        }),
        html: Object.freeze({ path: "playwright-report", type: "directory" }),
        json: Object.freeze({ path: `${REPORT_STAGING_DIRECTORY}/results.json`, type: "file" }),
        junit: Object.freeze({ path: `${REPORT_STAGING_DIRECTORY}/results.xml`, type: "file" }),
        artifacts: Object.freeze({ path: "test-results", type: "directory" }),
        allureResults: Object.freeze({ path: "allure-results", type: "directory" }),
        allureReport: Object.freeze({ path: "allure-report", type: "directory" }),
        evidenceReports: Object.freeze({ path: "evidence-reports", type: "directory" }),
        dataGenerationLogs: Object.freeze({
            path: `${REPORT_STAGING_DIRECTORY}/data-generation-logs.json`,
            type: "file"
        })
    })
});
