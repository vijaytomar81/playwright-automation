import { mkdtemp, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { expect, test } from "@playwright/test";
import { Workbook } from "exceljs";

import { generateWorkbook } from "@reporting/excel/generate-workbook";
import { parseNativeResults } from "@reporting/ingestion/native-results";
import { summarySchema } from "@reporting/schema/summary.schema";
import { reportingStyles, worksheetHeaderCategories } from "@reporting/style/reporting.style";
import { formatDuration } from "@reporting/utils/format-duration";

import type { DataDiagnosticsReport } from "@data/utils/data-diagnostics-output";
import type { ScreenshotCollection } from "@reporting/evidence/collect-screenshots";

const start = "2026-12-15T12:00:00.000Z";

function nativeReport(
    statuses: readonly string[],
    browsers: readonly string[] = [],
    metadata: readonly Record<string, unknown>[] = []
) {
    return {
        suites: [
            {
                specs: statuses.map((status, index) => ({
                    id: `test-${index}`,
                    title: `Test ${index}`,
                    file: "example.spec.ts",
                    tests: [
                        {
                            projectName: "execution",
                            status:
                                status === "passed"
                                    ? "expected"
                                    : status === "skipped"
                                      ? "skipped"
                                      : "unexpected",
                            results: [
                                {
                                    retry: 0,
                                    status,
                                    duration: 10,
                                    startTime: start,
                                    workerIndex: 0,
                                    ...(status === "failed"
                                        ? { error: { message: "Failed" } }
                                        : {}),
                                    attachments: [
                                        ...(status === "failed"
                                            ? [
                                                  {
                                                      name: "screenshot",
                                                      contentType: "image/png",
                                                      path: "/tmp/example.png"
                                                  }
                                              ]
                                            : []),
                                        {
                                            name: "evidence",
                                            contentType: "application/json",
                                            body: Buffer.from(
                                                JSON.stringify({
                                                    Premium: index === 0 ? 0 : false,
                                                    browser: browsers[index] ?? "chromium",
                                                    Extra: index === 0 ? "=1+1" : "other",
                                                    ...metadata[index]
                                                })
                                            ).toString("base64")
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                }))
            }
        ],
        errors: [],
        stats: { startTime: start, duration: 100 }
    };
}

async function openWorkbook(file: string): Promise<Workbook> {
    const workbook = new Workbook();
    await workbook.xlsx.readFile(file);
    return workbook;
}

function sectionLabels(workbook: Workbook): string[] {
    const labels: string[] = [];
    workbook.getWorksheet("Summary")!.eachRow((row) => {
        if (typeof row.getCell(1).value === "string") labels.push(String(row.getCell(1).value));
    });
    return labels;
}

test.describe("Excel execution workbooks", () => {
    test("writes conditional sheets, selected columns and relative hyperlinks", async () => {
        const runDirectory = await mkdtemp(path.join(os.tmpdir(), "report-workbook-"));
        try {
            const execution = parseNativeResults(nativeReport(["passed", "failed", "skipped"]));
            const screenshots: ScreenshotCollection = {
                records: execution.records.map(({ nativeId, project }, index) => ({
                    nativeId,
                    project,
                    screenshots: [],
                    ...(index === 1 ? { link: "screenshots/s-123abc.png" } : {})
                })),
                warnings: []
            };
            const file = await generateWorkbook({
                runDirectory,
                hierarchyValues: ["Allianz", "AZO", "Motor"],
                startedAt: start,
                execution,
                screenshots,
                summaryValues: { mode: "CI", environment: "QA" }
            });
            expect(path.dirname(file)).toBe(
                await import("node:fs/promises").then(({ realpath }) => realpath(runDirectory))
            );
            expect(path.basename(file)).toBe(`${path.basename(runDirectory)}.xlsx`);
            const workbook = await openWorkbook(file);
            expect(workbook.worksheets.map(({ name }) => name)).toEqual([
                "Summary",
                "All",
                "Passed",
                "Failed",
                "Skipped",
                "Missing Reporting Fields"
            ]);
            expect(workbook.getWorksheet("Summary")!.getCell("A1").value).toBe(
                "EXECUTION REPORT | Allianz-AZO-Motor"
            );
            expect(sectionLabels(workbook)).toContain("Browser Details");
            const all = workbook.getWorksheet("All")!;
            const summary = workbook.getWorksheet("Summary")!;
            expect(summary.autoFilter).toBeUndefined();
            expect(summary.columnCount).toBe(2);
            for (const address of ["A1", "B1", "A3", "B4"]) {
                const border = summary.getCell(address).border;
                for (const edge of ["top", "bottom", "left", "right"] as const) {
                    expect(border[edge]).toMatchObject({
                        style: "thin",
                        color: { argb: "FFB9C8D7" }
                    });
                }
            }
            const statusColumn = (all.getRow(1).values as string[]).indexOf("Status");
            expect([2, 3, 4].map((row) => all.getCell(row, statusColumn).value)).toEqual([
                "Passed",
                "Failed",
                "Skipped"
            ]);
            expect(summary.getCell("A2").border?.top).toBeUndefined();
            expect(all.getCell("A1").border?.top).toBeUndefined();
            for (const sheet of workbook.worksheets) {
                sheet.eachRow((row) => row.eachCell((cell) => expect(cell.isMerged).toBe(false)));
            }
            for (const address of ["A1", "A3", "A4"]) {
                expect(summary.getCell(address).alignment.indent).toBe(1);
                expect(summary.getCell(address).alignment.wrapText).toBeFalsy();
            }
            expect(summary.getRow(1).height).toBe(32);
            expect(summary.getRow(3).height).toBeUndefined();
            expect(summary.getRow(4).height).toBeUndefined();
            for (const sheet of workbook.worksheets.filter(({ name }) => name !== "Summary")) {
                expect(sheet.autoFilter).toMatch(/^A1:/);
            }
            for (const sheet of workbook.worksheets) {
                sheet.eachRow((row) =>
                    row.eachCell((cell) => {
                        expect(cell.alignment?.wrapText).toBeFalsy();
                    })
                );
            }
            let summaryHeader = 0;
            summary.eachRow((row, index) => {
                if (row.getCell(1).value === "Status" && row.getCell(2).value === "Count (%)")
                    summaryHeader = index;
            });
            expect(summaryHeader).toBeGreaterThan(0);
            expect(summary.getCell(summaryHeader, 2).value).toBe("Count (%)");
            expect(summary.getCell(summaryHeader, 2).alignment.horizontal).toBe("left");
            for (const [offset, count, color, numberFormat] of [
                [1, 3, "FFE7EDF1", "0"],
                [2, 1, "FFE2F0D9", '0" (33%)"'],
                [3, 0, "FFFFF2CC", '0" (0%)"'],
                [4, 1, "FFFFC7CE", '0" (33%)"'],
                [5, 1, "FFFCE4D6", '0" (33%)"'],
                [6, 1, "FFE7EDF1", '0" (33%)"']
            ] as const) {
                const row = summaryHeader + offset;
                expect(summary.getCell(row, 2).value).toBe(count);
                expect(summary.getCell(row, 2).alignment.horizontal).toBe("left");
                expect(summary.getCell(row, 2).numFmt).toBe(numberFormat);
                for (let column = 1; column <= 2; column++)
                    expect(summary.getCell(row, column).fill).toMatchObject({
                        fgColor: { argb: color }
                    });
            }
            for (const name of [
                "All",
                "Passed",
                "Failed",
                "Skipped",
                "Missing Reporting Fields"
            ] as const) {
                const category = worksheetHeaderCategories[name];
                const header =
                    reportingStyles.worksheets?.[name]?.header ??
                    Object.entries(reportingStyles.worksheetHeaders ?? {}).find(
                        ([key]) => key === category
                    )?.[1];
                const color = `FF${header?.backgroundColor?.slice(1).toUpperCase()}`;
                const sheet = workbook.getWorksheet(name)!;
                sheet.getRow(1).eachCell((cell) => {
                    expect(cell.fill).toMatchObject({ fgColor: { argb: color } });
                    expect(cell.font).toMatchObject({ bold: true, color: { argb: "FFFFFFFF" } });
                });
            }
            const headers = all.getRow(1).values as string[];
            expect(headers).toContain("Premium");
            expect(headers).not.toContain("VRN");
            expect(headers).not.toContain("MQS Quote Id");
            const premium = headers.indexOf("Premium");
            const screenshot = headers.indexOf("Screenshot");
            expect(all.getCell(2, premium).value).toBe("0");
            expect(all.getCell(3, premium).value).toBe("false");
            expect(all.getCell(2, screenshot).value).toBe("");
            expect(all.getCell(3, screenshot).value).toMatchObject({
                text: "View Screenshot",
                hyperlink: "screenshots/s-123abc.png"
            });
            expect(all.getCell(3, premium).alignment.horizontal).toBe("left");
            expect(workbook.getWorksheet("Missing Reporting Fields")!.getCell("B2").value).toBe(
                "=1+1"
            );
            await expect(
                generateWorkbook({
                    runDirectory,
                    hierarchyValues: ["Allianz", "AZO", "Motor"],
                    startedAt: start,
                    execution
                })
            ).rejects.toThrow(/already exists/);
            expect(await readdir(runDirectory)).toHaveLength(1);
        } finally {
            await rm(runDirectory, { recursive: true, force: true });
        }
    });

    test("omits All and refers mixed browser details to the status sheet", async () => {
        const runDirectory = await mkdtemp(path.join(os.tmpdir(), "report-workbook-"));
        try {
            const execution = parseNativeResults(
                nativeReport(["passed", "passed"], ["chromium", "firefox"])
            );
            const workbook = await openWorkbook(
                await generateWorkbook({
                    runDirectory,
                    hierarchyValues: ["Framework"],
                    startedAt: start,
                    execution
                })
            );
            expect(workbook.worksheets.map(({ name }) => name)).toEqual([
                "Summary",
                "Passed",
                "Missing Reporting Fields"
            ]);
            expect(sectionLabels(workbook)).toContain("Browser Details");
            const summary = workbook.getWorksheet("Summary")!;
            const browserRow = summary
                .getColumn(1)
                .values!.findIndex((value) => value === "Browser");
            expect(summary.getCell(browserRow, 2).value).toBe(
                "Refer to respective status sheet for browser details"
            );
        } finally {
            await rm(runDirectory, { recursive: true, force: true });
        }
    });

    test("writes end time, viewport and durations in hours, minutes and seconds", async () => {
        const runDirectory = await mkdtemp(path.join(os.tmpdir(), "report-workbook-"));
        try {
            const report = nativeReport(["passed"], ["chromium"], [{ viewport: "1280x720" }]);
            report.suites[0].specs[0].tests[0].results[0].duration = 60_123;
            report.stats.duration = 60_123;
            const execution = parseNativeResults(report);
            expect(execution.records[0].values.endTime).toBe("2026-12-15T12:01:00.123Z");
            const workbook = await openWorkbook(
                await generateWorkbook({
                    runDirectory,
                    hierarchyValues: ["Framework"],
                    startedAt: start,
                    execution
                })
            );
            const sheet = workbook.getWorksheet("Passed")!;
            const headers = sheet.getRow(1).values as unknown[];
            expect(sheet.getCell(2, headers.indexOf("End Time")).value).toBe(
                "2026-12-15T12:01:00.123Z"
            );
            expect(sheet.getCell(2, headers.indexOf("Viewport")).value).toBe("1280x720");
            expect(sheet.getCell(2, headers.indexOf("Duration")).value).toBe(
                formatDuration(60_123)
            );
            const summary = workbook.getWorksheet("Summary")!;
            const fields = new Map<unknown, unknown>();
            summary.eachRow((row) => fields.set(row.getCell(1).value, row.getCell(2).value));
            expect(fields.get("Duration")).toBe(formatDuration(60_123));
        } finally {
            await rm(runDirectory, { recursive: true, force: true });
        }
    });

    test("summarizes shared and mixed device and browser metadata", async () => {
        for (const mixed of [false, true]) {
            const runDirectory = await mkdtemp(path.join(os.tmpdir(), "report-workbook-"));
            try {
                const execution = parseNativeResults(
                    nativeReport(
                        ["passed", "passed"],
                        ["chromium", "chromium"],
                        [
                            { device: "macOS (24.0)", browserVersion: "1", headless: true },
                            {
                                device: mixed ? "Linux (6.0)" : "macOS (24.0)",
                                browserVersion: mixed ? "2" : "1",
                                headless: true
                            }
                        ]
                    )
                );
                const workbook = await openWorkbook(
                    await generateWorkbook({
                        runDirectory,
                        hierarchyValues: ["Framework"],
                        startedAt: start,
                        execution
                    })
                );
                const summary = workbook.getWorksheet("Summary")!;
                const fields = new Map<unknown, unknown>();
                summary.eachRow((row) => fields.set(row.getCell(1).value, row.getCell(2).value));
                const fieldValue = (label: string) => fields.get(label);
                expect(fieldValue("Device")).toBe(
                    mixed ? "Refer to respective status sheet for device details" : "macOS (24.0)"
                );
                expect(fieldValue("Browser")).toBe(
                    mixed ? "Refer to respective status sheet for browser details" : "chromium"
                );
                expect(fieldValue("Browser Version")).toBe(mixed ? undefined : "1");
            } finally {
                await rm(runDirectory, { recursive: true, force: true });
            }
        }
    });

    test("writes a preparation failure without native tests", async () => {
        const runDirectory = await mkdtemp(path.join(os.tmpdir(), "report-workbook-"));
        try {
            const preparation: DataDiagnosticsReport = {
                version: 1,
                operation: "preparation",
                status: "failed",
                createdAt: start,
                selection: { product: "Motor" },
                summary: { errorCount: 1 },
                preparedFiles: ["partial.json"],
                diagnostics: {
                    errors: [
                        {
                            code: "MISSING",
                            severity: "error",
                            category: "workbook-structure",
                            message: "Missing workbook"
                        }
                    ],
                    warnings: []
                }
            };
            const workbook = await openWorkbook(
                await generateWorkbook({
                    runDirectory,
                    hierarchyValues: ["Motor"],
                    startedAt: start,
                    diagnostics: {
                        preparation,
                        frameworkErrors: [
                            {
                                runId: "run",
                                createdAt: start,
                                category: "initialization",
                                code: "FAIL",
                                message: "Preparation failed",
                                details: {}
                            }
                        ]
                    }
                })
            );
            expect(workbook.worksheets.map(({ name }) => name)).toEqual([
                "Summary",
                "Data Preparation",
                "Data Validation Errors",
                "Framework Errors"
            ]);
            expect(sectionLabels(workbook)).not.toContain("Browser Details");
            const summary = workbook.getWorksheet("Summary")!;
            let status = "";
            summary.eachRow((row) => {
                if (row.getCell(1).value === "Overall Status")
                    status = String(row.getCell(2).value);
            });
            expect(status).toBe("");
        } finally {
            await rm(runDirectory, { recursive: true, force: true });
        }
    });

    test("includes execution-scoped generation diagnostics and configured Summary order", async () => {
        const runDirectory = await mkdtemp(path.join(os.tmpdir(), "report-workbook-"));
        try {
            const generation: DataDiagnosticsReport = {
                version: 1,
                operation: "generation",
                status: "completed_with_warnings",
                createdAt: start,
                selection: {},
                summary: { jsonFilesGenerated: 1 },
                generatedFiles: [{ outputPath: "generated.json" }],
                diagnostics: {
                    errors: [],
                    warnings: [
                        {
                            code: "WARN",
                            category: "case-values",
                            severity: "warning",
                            message: "Check value"
                        }
                    ]
                }
            };
            const workbook = await openWorkbook(
                await generateWorkbook({
                    runDirectory,
                    hierarchyValues: ["Motor"],
                    startedAt: start,
                    summary: [...summarySchema].reverse(),
                    diagnostics: { generation }
                })
            );
            expect(workbook.worksheets.map(({ name }) => name)).toEqual([
                "Summary",
                "Data Generation",
                "Data Validation Warnings"
            ]);
            expect(sectionLabels(workbook)[1]).toBe("Report Paths");
            expect(workbook.getWorksheet("Data Generation")!.getCell("C2").value).toContain(
                "generated.json"
            );
        } finally {
            await rm(runDirectory, { recursive: true, force: true });
        }
    });

    test("omits data generation and framework diagnostic sheets when configured off", async () => {
        const runDirectory = await mkdtemp(path.join(os.tmpdir(), "report-workbook-"));
        try {
            const preparation: DataDiagnosticsReport = {
                version: 1,
                operation: "preparation",
                status: "completed_with_warnings",
                createdAt: start,
                selection: {},
                summary: { warningCount: 1 },
                diagnostics: {
                    errors: [],
                    warnings: [
                        {
                            code: "WARN",
                            category: "case-values",
                            severity: "warning",
                            message: "Check value"
                        }
                    ]
                }
            };
            const workbook = await openWorkbook(
                await generateWorkbook({
                    runDirectory,
                    hierarchyValues: ["Motor"],
                    startedAt: start,
                    diagnostics: {
                        preparation,
                        frameworkErrors: [
                            {
                                runId: "run",
                                createdAt: start,
                                category: "initialization",
                                code: "FAIL",
                                message: "Preparation failed",
                                details: {}
                            }
                        ]
                    },
                    includeDataGenerationLogs: false,
                    includeFrameworkLogs: false
                })
            );
            expect(workbook.worksheets.map(({ name }) => name)).toEqual(["Summary"]);
        } finally {
            await rm(runDirectory, { recursive: true, force: true });
        }
    });

    test("rejects unsafe screenshot links and mismatched screenshot records", async () => {
        const runDirectory = await mkdtemp(path.join(os.tmpdir(), "report-workbook-"));
        try {
            const execution = parseNativeResults(nativeReport(["failed"]));
            const base = { runDirectory, hierarchyValues: ["Motor"], startedAt: start, execution };
            await expect(
                generateWorkbook({ ...base, screenshots: { records: [], warnings: [] } })
            ).rejects.toThrow(/do not match/);
            const screenshots: ScreenshotCollection = {
                records: [
                    {
                        nativeId: "test-0",
                        project: "execution",
                        screenshots: [],
                        link: "https://example.com/image.png"
                    }
                ],
                warnings: []
            };
            const workbook = await openWorkbook(await generateWorkbook({ ...base, screenshots }));
            const failed = workbook.getWorksheet("Failed")!;
            const headers = failed.getRow(1).values as string[];
            expect(failed.getCell(2, headers.indexOf("Screenshot")).value).toBe("");
        } finally {
            await rm(runDirectory, { recursive: true, force: true });
        }
    });
});
