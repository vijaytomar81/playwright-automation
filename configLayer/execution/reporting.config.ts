import type { ReportingConfiguration } from "./execution.types";

export const PLAYWRIGHT_ARTIFACTS_DIRECTORY = "playwright-artifacts";

/** Report paths and generic run identity formatting for this consumer. */
export const reportingConfig: ReportingConfiguration = Object.freeze({
    reportRoot: "reports",
    retentionDays: 5,
    unspecifiedValue: "ALL",
    destinations: Object.freeze({
        frameworkErrors: Object.freeze({
            path: `${PLAYWRIGHT_ARTIFACTS_DIRECTORY}/framework-logs.json`,
            type: "file"
        }),
        html: Object.freeze({ path: "playwright-report", type: "directory" }),
        json: Object.freeze({
            path: `${PLAYWRIGHT_ARTIFACTS_DIRECTORY}/results.json`,
            type: "file"
        }),
        junit: Object.freeze({
            path: `${PLAYWRIGHT_ARTIFACTS_DIRECTORY}/results.xml`,
            type: "file"
        }),
        artifacts: Object.freeze({ path: "test-results", type: "directory" }),
        allureResults: Object.freeze({ path: "allure-results", type: "directory" }),
        allureReport: Object.freeze({ path: "allure-report", type: "directory" }),
        evidenceReports: Object.freeze({ path: "evidence-reports", type: "directory" }),
        testData: Object.freeze({ path: "test-data", type: "directory" }),
        dataGenerationLogs: Object.freeze({
            path: `${PLAYWRIGHT_ARTIFACTS_DIRECTORY}/data-generation-logs.json`,
            type: "file"
        })
    })
});
