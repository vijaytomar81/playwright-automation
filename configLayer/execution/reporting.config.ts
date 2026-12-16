import type { ReportingConfiguration } from "./execution.types";

export const DATA_GENERATION_REPORT_FILE = "data-generation.json";

/** Report paths and generic run identity formatting for this consumer. */
export const reportingConfig: ReportingConfiguration = Object.freeze({
    reportRoot: "reports",
    retentionDays: 5,
    unspecifiedValue: "ALL",
    destinations: Object.freeze({
        frameworkErrors: "framework-errors.json",
        html: "playwright-report",
        json: "results.json",
        junit: "results.xml",
        artifacts: "test-results",
        allureResults: "allure-results",
        allureReport: "allure-report",
        evidenceReports: "evidence-reports"
    })
});
