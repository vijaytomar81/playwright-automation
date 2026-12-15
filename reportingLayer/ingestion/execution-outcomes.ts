import { validateOverallStatusConfig } from "@reporting/config/overall-status.config";

import type { OverallStatusConfiguration } from "@reporting/config/overall-status.config";
import type { ExecutionRecord } from "./native-results";

/** Flaky tests have a successful final outcome after at least one retry. */
export function summarizeOutcomes(
    records: readonly ExecutionRecord[],
    config: OverallStatusConfiguration
) {
    validateOverallStatusConfig(config);
    const flaky = records.filter(
        ({ status, attempts }) => status === "passed" && attempts.some(({ retry }) => retry > 0)
    ).length;
    const finalPassed = records.filter(({ status }) => status === "passed").length;
    const failed = records.filter(({ status }) => status === "failed").length;
    const skipped = records.filter(({ status }) => status === "skipped").length;
    const passed = finalPassed - flaky;
    const executed = finalPassed + failed;
    const qualifyingPasses = config.passBasis === "firstAttempt" ? passed : finalPassed;
    const overallStatus =
        executed === 0
            ? undefined
            : qualifyingPasses * 100 >= config.stableThresholdPercent * executed
              ? "Stable"
              : "Unstable";
    return { totalTests: records.length, passed, flaky, failed, skipped, executed, overallStatus };
}
