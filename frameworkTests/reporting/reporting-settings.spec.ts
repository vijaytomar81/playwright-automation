import { expect, test } from "@playwright/test";

import { reportingConfig } from "@config/execution/reporting.config";
import { duration, overallPassBasis, scenarioLimit } from "@reporting/config/reporting-options";
import { emailStyles } from "@reporting/style/email.style";
import type { ReportingConfiguration, ReportingSettings } from "@config/execution/execution.types";
import type { DurationFormat } from "@reporting/config/reporting-options";
import { validateReportingSettings } from "@reporting/config/validate-reporting-config";

test.describe("Central reporting settings", () => {
    test("exposes editor-completable choices and validates the defaults", () => {
        expect(reportingConfig.duration.format).toBe(duration.mmssSSS);
        expect(reportingConfig.overallStatus.passBasis).toBe(overallPassBasis.firstAttempt);
        expect(reportingConfig.emailTemplate.failedScenarioLimit).toBe(scenarioLimit.top10);
        expect(reportingConfig.emailTemplate.colors).toEqual(emailStyles);
        expect(() => validateReportingSettings(reportingConfig)).not.toThrow();
    });

    test("rejects unsupported duration formats at runtime", () => {
        const invalidSettings: ReportingConfiguration & ReportingSettings = {
            ...reportingConfig,
            duration: { format: "mm:ss:SSS" as DurationFormat }
        };

        expect(() => validateReportingSettings(invalidSettings)).toThrow(
            expect.objectContaining({ code: "INVALID_REPORTING_SETTINGS" })
        );
    });
});
