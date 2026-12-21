import type { ReportingConfiguration, ReportingSettings } from "./execution.types";

/** Supported duration formats exposed as editor-completable properties. */
export const duration = Object.freeze({
    hh: Object.freeze({
        mm: Object.freeze({
            ss: Object.freeze({
                SSS: "hh:mm:ss.SSS",
                plain: "hh:mm:ss"
            }),
            plain: "hh:mm"
        })
    }),
    mm: Object.freeze({
        ss: Object.freeze({
            SSS: "mm:ss.SSS",
            plain: "mm:ss"
        })
    }),
    ss: Object.freeze({
        SSS: "ss.SSS",
        plain: "ss"
    })
} as const);

export const durationFormats = Object.freeze([
    duration.hh.mm.ss.SSS,
    duration.hh.mm.ss.plain,
    duration.hh.mm.plain,
    duration.mm.ss.SSS,
    duration.mm.ss.plain,
    duration.ss.SSS,
    duration.ss.plain
]);

/** Supported status bases exposed as editor-completable properties. */
export const overallPassBasis = Object.freeze({
    firstAttempt: "firstAttempt",
    finalOutcome: "finalOutcome"
} as const);

/** Common scenario-list choices; any positive integer is also valid. */
export const scenarioLimit = Object.freeze({
    all: "all",
    top10: 10,
    top20: 20
} as const);

/** Report paths, presentation defaults and retention for this consumer. */
export const reportingConfig: ReportingConfiguration & ReportingSettings = Object.freeze({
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
    }),
    duration: Object.freeze({
        format: duration.mm.ss.SSS
    }),
    overallStatus: Object.freeze({
        passBasis: overallPassBasis.firstAttempt,
        stableThresholdPercent: 95
    }),
    workbookDiagnostics: Object.freeze({
        includeDataGenerationLogs: true,
        includeFrameworkLogs: true
    }),
    emailTemplate: Object.freeze({
        failedScenarioLimit: scenarioLimit.top10,
        flakyScenarioLimit: scenarioLimit.top10,
        colors: Object.freeze({
            brand: "#B64A00",
            headerText: "#FFFFFF",
            pageBackground: "#F3F4F6",
            surface: "#FFFFFF",
            text: "#20242D",
            mutedText: "#5B6472",
            border: "#D9DEE7",
            link: "#1457A6",
            passed: "#237A3B",
            failed: "#B42318",
            flaky: "#B54708",
            skipped: "#667085"
        })
    })
});
