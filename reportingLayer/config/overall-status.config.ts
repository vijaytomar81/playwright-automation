import { FrameworkError } from "@framework/execution/errors/framework-error";

export interface OverallStatusConfiguration {
    /** firstAttempt excludes flaky passes from the numerator. */
    readonly passBasis: "firstAttempt" | "finalOutcome";
    /** Percentage from 0 to 100, compared before display rounding. */
    readonly stableThresholdPercent: number;
}

export const overallStatusConfig: OverallStatusConfiguration = {
    passBasis: "firstAttempt",
    stableThresholdPercent: 95
};

export function validateOverallStatusConfig(config: OverallStatusConfiguration): void {
    if (
        !config ||
        !["firstAttempt", "finalOutcome"].includes(config.passBasis) ||
        !Number.isFinite(config.stableThresholdPercent) ||
        config.stableThresholdPercent < 0 ||
        config.stableThresholdPercent > 100
    ) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_OVERALL_STATUS_CONFIGURATION",
            message: "Overall status requires a valid pass basis and a threshold from 0 to 100."
        });
    }
}
