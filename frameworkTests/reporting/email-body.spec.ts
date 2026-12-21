import { test, expect } from "@playwright/test";

import { reportingConfig } from "@config/execution/reporting.config";
import { scenarioLimit } from "@reporting/config/reporting-options";
import type { EmailTemplateConfiguration } from "@config/execution/execution.types";
import { validateEmailTemplateConfiguration } from "@reporting/config/validate-reporting-config";
import { renderEmailBody } from "@reporting/email/render-email-body";
import type { EmailBodyOptions } from "@reporting/email/render-email-body";
import { summarizeExecution } from "@reporting/ingestion/execution-summary";
import type { ExecutionRecord } from "@reporting/ingestion/native-results";

function record(
    title: string,
    status: ExecutionRecord["status"],
    attempts: readonly { readonly retry: number; readonly status: string }[],
    error?: string
): ExecutionRecord {
    return {
        nativeId: title,
        title,
        file: "frameworkTests/sample.spec.ts",
        project: "chromium",
        status,
        values: error ? { error } : {},
        attempts: attempts.map(({ retry, status: attemptStatus }) => ({
            retry,
            status: attemptStatus,
            duration: 1000,
            startedAt: "2026-12-18T12:00:00.000Z",
            attachments: []
        }))
    };
}

const failedRecords = [
    record("Failed <one>", "failed", [{ retry: 0, status: "failed" }], "<timeout> & retry"),
    record("Failed two", "failed", [{ retry: 0, status: "failed" }]),
    record("Flaky one", "passed", [
        { retry: 0, status: "failed" },
        { retry: 1, status: "passed" }
    ]),
    record("Flaky two", "passed", [
        { retry: 0, status: "failed" },
        { retry: 1, status: "passed" }
    ]),
    record("Passed once", "passed", [{ retry: 0, status: "passed" }]),
    record("Skipped", "skipped", [{ retry: 0, status: "skipped" }])
];

function options(
    configuration: EmailTemplateConfiguration = reportingConfig.emailTemplate
): EmailBodyOptions {
    return {
        runTitle: "Sample target on test",
        runId: "Framework_20261218_120000_000",
        resultStatus: "failed",
        details: [
            { label: "Target", value: "Sample target" },
            { label: "Environment", value: "test" },
            { label: "Duration", value: "00:00:06" }
        ],
        summary: summarizeExecution(failedRecords),
        links: [
            { label: "Playwright report", url: "https://reports.example.test/playwright" },
            { label: "Unsafe link", url: "javascript:alert(1)" }
        ],
        configuration
    };
}

test.describe("Email body reporting", () => {
    test("renders the shared Excel outcome summary and limits scenario lists", async () => {
        const html = await renderEmailBody(
            options({
                ...reportingConfig.emailTemplate,
                failedScenarioLimit: 1,
                flakyScenarioLimit: 1
            })
        );

        expect(html).toContain("COMPLETED WITH FAILURES · 3 OF 6 EVENTUALLY PASSED");
        expect(html).toContain("Pass rate");
        expect(html).toContain("50.0%");
        expect(html).toContain("Failed scenarios · showing 1 of 2");
        expect(html).toContain("Flaky scenarios · showing 1 of 2");
        expect(html).toContain("Failed &lt;one&gt;");
        expect(html).not.toContain("Failed two");
        expect(html).not.toContain("Flaky two");
        expect(html).toContain("See the full report for all scenarios.");
        expect(html).toContain("https://reports.example.test/playwright");
        expect(html).not.toContain("javascript:");
        expect(html).toContain("&lt;timeout&gt; &amp; retry");
        expect(html).not.toContain("<timeout>");
    });

    test("supports showing every failed and flaky scenario and a configurable palette", async () => {
        const configuration: EmailTemplateConfiguration = {
            ...reportingConfig.emailTemplate,
            failedScenarioLimit: scenarioLimit.all,
            flakyScenarioLimit: scenarioLimit.all,
            colors: {
                ...reportingConfig.emailTemplate.colors,
                brand: "#123456",
                failed: "#654321"
            }
        };
        validateEmailTemplateConfiguration(configuration);
        const html = await renderEmailBody(options(configuration));

        expect(html).toContain('bgcolor="#123456"');
        expect(html).toContain("Failed scenarios (2)");
        expect(html).toContain("Flaky scenarios (2)");
        expect(html).toContain("Failed two");
        expect(html).toContain("Flaky two");
        expect(html).toContain("color:#654321");
    });

    test("rejects invalid scenario limits and color values", () => {
        expect(() =>
            validateEmailTemplateConfiguration({
                ...reportingConfig.emailTemplate,
                failedScenarioLimit: 0,
                flakyScenarioLimit: scenarioLimit.all
            })
        ).toThrow();
        expect(() =>
            validateEmailTemplateConfiguration({
                ...reportingConfig.emailTemplate,
                colors: { ...reportingConfig.emailTemplate.colors, brand: "red" }
            })
        ).toThrow();
    });
});
