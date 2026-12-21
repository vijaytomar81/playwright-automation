import type { ReportingConfiguration } from "./execution.types";

/** Report paths and generic run identity formatting for this consumer. */
export const reportingConfig: ReportingConfiguration = Object.freeze({
    reportRoot: "reports",
    retentionDays: 2,
    unspecifiedValue: "ALL",
    destinations: Object.freeze({
        frameworkErrors: Object.freeze({ path: "framework-logs.json", type: "file" }),
        html: Object.freeze({ path: "playwright-report", type: "directory" }),
        json: Object.freeze({ path: "results.json", type: "file" }),
        junit: Object.freeze({ path: "results.xml", type: "file" }),
        artifacts: Object.freeze({ path: "test-results", type: "directory" }),
        allureResults: Object.freeze({ path: "allure-results", type: "directory" }),
        allureReport: Object.freeze({ path: "allure-report", type: "directory" }),
        testData: Object.freeze({ path: "test-data", type: "directory" }),
        dataGenerationLogs: Object.freeze({ path: "data-preparation-logs.json", type: "file" }),
        emailBody: Object.freeze({ path: "email-body.html", type: "file" })
    })
});
