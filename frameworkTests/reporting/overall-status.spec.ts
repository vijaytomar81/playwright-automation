import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { expect, test } from "@playwright/test";
import { Workbook } from "exceljs";

import { reportingConfig } from "@config/execution/reporting.config";
import { overallPassBasis } from "@reporting/config/reporting-options";
import { validateOverallStatusConfig } from "@reporting/config/validate-reporting-config";
import { generateWorkbook } from "@reporting/excel/generate-workbook";
import { summarizeOutcomes } from "@reporting/ingestion/execution-outcomes";

import type { ExecutionRecord, ExecutionStatus } from "@reporting/ingestion/native-results";

function record(status: ExecutionStatus, retried = false): ExecutionRecord {
    const attempt = {
        retry: 0,
        status: status === "passed" && retried ? "failed" : status,
        duration: 10,
        startedAt: "2026-12-15T12:00:00.000Z",
        attachments: []
    };
    return {
        nativeId: "test",
        title: "Test",
        file: "test.spec.ts",
        project: "execution",
        status,
        values: { status },
        attempts: retried ? [attempt, { ...attempt, retry: 1, status }] : [attempt]
    };
}

test("evaluates first-attempt and final-outcome thresholds without double counting flaky tests", () => {
    const records = [
        ...Array.from({ length: 90 }, () => record("passed")),
        ...Array.from({ length: 7 }, () => record("passed", true)),
        ...Array.from({ length: 3 }, () => record("failed")),
        record("skipped")
    ];
    expect(summarizeOutcomes(records, reportingConfig.overallStatus)).toEqual({
        totalTests: 101,
        passed: 90,
        flaky: 7,
        failed: 3,
        skipped: 1,
        executed: 100,
        overallStatus: "Unstable"
    });
    expect(
        summarizeOutcomes(records, { passBasis: "finalOutcome", stableThresholdPercent: 95 })
            .overallStatus
    ).toBe("Stable");
    expect(
        summarizeOutcomes(records, { passBasis: "firstAttempt", stableThresholdPercent: 90 })
            .overallStatus
    ).toBe("Stable");
    expect(
        summarizeOutcomes(records, { passBasis: "firstAttempt", stableThresholdPercent: 90.01 })
            .overallStatus
    ).toBe("Unstable");
    expect(
        summarizeOutcomes([record("skipped")], reportingConfig.overallStatus).overallStatus
    ).toBeUndefined();
    expect(summarizeOutcomes([], reportingConfig.overallStatus).overallStatus).toBeUndefined();
});

test("writes flaky counts and the configured overall status into the workbook", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "overall-status-"));
    try {
        const file = await generateWorkbook({
            runDirectory: directory,
            hierarchyValues: ["Review"],
            startedAt: "2026-12-15T12:00:00.000Z",
            execution: {
                records: [
                    record("passed"),
                    record("passed", true),
                    record("failed"),
                    record("skipped")
                ],
                presentFields: ["status"],
                missingFields: [],
                globalErrors: [],
                warnings: []
            },
            overallStatus: { passBasis: "finalOutcome", stableThresholdPercent: 65 }
        });
        const workbook = new Workbook();
        await workbook.xlsx.readFile(file);
        const summary = workbook.getWorksheet("Summary")!;
        const values = new Map<
            string,
            { value: unknown; percentage: unknown; color: string | undefined }
        >();
        summary.eachRow((row) => {
            const fill = row.getCell(2).fill;
            values.set(String(row.getCell(1).value), {
                value: row.getCell(2).value,
                percentage: row.getCell(2).numFmt,
                color: fill?.type === "pattern" ? fill.fgColor?.argb : undefined
            });
        });
        expect(values.get("Overall Status")).toMatchObject({ value: "Stable", color: undefined });
        expect(values.get("Passed")).toMatchObject({ value: 1, percentage: '0" (25%)"' });
        expect(values.get("Flaky")).toMatchObject({
            value: 1,
            percentage: '0" (25%)"',
            color: "FFFFF2CC"
        });
        expect(values.get("Total Passed (Passed + Flaky)")).toMatchObject({
            value: 2,
            percentage: '0" (50%)"'
        });
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});

test("rejects invalid status thresholds", () => {
    for (const threshold of [-1, 101, NaN, Infinity]) {
        expect(() =>
            validateOverallStatusConfig({
                passBasis: overallPassBasis.firstAttempt,
                stableThresholdPercent: threshold
            })
        ).toThrow(/Overall status requires/);
    }
});
