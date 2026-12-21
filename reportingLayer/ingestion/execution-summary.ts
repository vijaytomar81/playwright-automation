import { reportingConfig } from "@config/execution/reporting.config";
import { validateOverallStatusConfig } from "@reporting/config/validate-reporting-config";
import type { OverallStatusConfiguration } from "@config/execution/execution.types";
import { summarizeOutcomes } from "./execution-outcomes";
import type { ExecutionRecord } from "./native-results";

export interface ExecutionOutcomeSummary {
    readonly totalTests: number;
    readonly passed: number;
    readonly flaky: number;
    readonly failed: number;
    readonly skipped: number;
    readonly executed: number;
    readonly overallStatus?: "Stable" | "Unstable";
    readonly totalPassed: number;
    readonly failedRecords: readonly ExecutionRecord[];
    readonly flakyRecords: readonly ExecutionRecord[];
    /** Final-outcome pass percentage, including skipped tests in the denominator. */
    readonly passRate: number;
    /** Precise status shares for visualizations and percentage labels. */
    readonly percentages: Readonly<
        Record<"passed" | "flaky" | "failed" | "skipped" | "executed" | "totalPassed", number>
    >;
    /** Whole-number percentages matching the workbook's current display. */
    readonly roundedPercentages: Readonly<
        Record<"passed" | "flaky" | "failed" | "skipped" | "executed" | "totalPassed", number>
    >;
}

function percentage(value: number, total: number): number {
    return total === 0 ? 0 : (value / total) * 100;
}

/** Build the single outcome summary shared by the workbook and email body. */
export function summarizeExecution(
    records: readonly ExecutionRecord[],
    config: OverallStatusConfiguration = reportingConfig.overallStatus
): ExecutionOutcomeSummary {
    validateOverallStatusConfig(config);
    const outcomes = summarizeOutcomes(records, config);
    const overallStatus = outcomes.overallStatus as "Stable" | "Unstable" | undefined;
    const failedRecords = records.filter(({ status }) => status === "failed");
    const flakyRecords = records.filter(
        ({ status, attempts }) => status === "passed" && attempts.some(({ retry }) => retry > 0)
    );
    const totalPassed = outcomes.passed + outcomes.flaky;
    const percentages = Object.freeze({
        passed: percentage(outcomes.passed, outcomes.totalTests),
        flaky: percentage(outcomes.flaky, outcomes.totalTests),
        failed: percentage(outcomes.failed, outcomes.totalTests),
        skipped: percentage(outcomes.skipped, outcomes.totalTests),
        executed: percentage(outcomes.executed, outcomes.totalTests),
        totalPassed: percentage(totalPassed, outcomes.totalTests)
    });
    const roundedPercentages = Object.freeze(
        Object.fromEntries(
            Object.entries(percentages).map(([field, value]) => [field, Math.round(value)])
        )
    ) as ExecutionOutcomeSummary["roundedPercentages"];

    return Object.freeze({
        ...outcomes,
        overallStatus,
        totalPassed,
        failedRecords: Object.freeze(failedRecords),
        flakyRecords: Object.freeze(flakyRecords),
        passRate: percentages.totalPassed,
        percentages,
        roundedPercentages
    });
}
