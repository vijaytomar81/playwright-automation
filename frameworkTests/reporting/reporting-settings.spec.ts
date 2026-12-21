import { expect, test } from "@playwright/test";

import {
    duration,
    overallPassBasis,
    reportingConfig,
    scenarioLimit
} from "@config/execution/reporting.config";
import type {
    DurationFormat,
    ReportingConfiguration,
    ReportingSettings
} from "@config/execution/execution.types";
import { validateReportingSettings } from "@reporting/config/validate-reporting-config";

test.describe("Central reporting settings", () => {
    test("exposes editor-completable choices and validates the defaults", () => {
        expect(reportingConfig.duration.format).toBe(duration.mm.ss.SSS);
        expect(reportingConfig.overallStatus.passBasis).toBe(overallPassBasis.firstAttempt);
        expect(reportingConfig.emailTemplate.failedScenarioLimit).toBe(scenarioLimit.top10);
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
