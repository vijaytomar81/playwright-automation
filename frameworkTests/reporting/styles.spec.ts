import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { expect, test } from "@playwright/test";
import { Workbook } from "exceljs";

import { generateWorkbook } from "@reporting/excel/generate-workbook";
import { parseNativeResults } from "@reporting/ingestion/native-results";
import { evidenceFields } from "@reporting/schema/evidence.schema";
import { summarySchema } from "@reporting/schema/summary.schema";
import { validateReportingStyles } from "@reporting/style/apply-reporting-style";
import { reportingStyles } from "@reporting/style/reporting.style";

import { allSheetsDemoInputs } from "./fixtures/all-sheets-demo";

import type { ReportingStyles } from "@reporting/style/reporting.style";

test("applies section, field, worksheet and status styles with property inheritance", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "report-styles-"));
    try {
        const startedAt = "2026-12-15T12:00:00.000Z";
        const execution = parseNativeResults({
            suites: [
                {
                    specs: ["passed", "failed"].map((status, index) => ({
                        id: `test-${index}`,
                        title: `Test ${index}`,
                        file: "example.spec.ts",
                        tests: [
                            {
                                projectName: "execution",
                                status: status === "passed" ? "expected" : "unexpected",
                                results: [
                                    {
                                        retry: 0,
                                        status,
                                        duration: 10,
                                        startTime: startedAt,
                                        workerIndex: 0,
                                        attachments: []
                                    }
                                ]
                            }
                        ]
                    }))
                }
            ],
            errors: [],
            stats: { startTime: startedAt, duration: 20 }
        });
        const styles: ReportingStyles = {
            ...reportingStyles,
            summaryColumnWidths: { A: 32, B: 80 },
            defaults: { fontName: "Arial", fontSize: 10, fontColor: "#111111" },
            summarySections: { executionInformation: { backgroundColor: "#123456" } },
            summaryFields: { runId: { value: { fontSize: 15, italic: true } } },
            evidenceFields: {
                status: { header: { backgroundColor: "#ABCDEF" }, cell: { bold: true } }
            },
            worksheets: { Failed: { columns: { status: { cell: { fontColor: "#990011" } } } } },
            statuses: { failed: { backgroundColor: "#FFDDDD" } }
        };
        const file = await generateWorkbook({
            runDirectory: directory,
            hierarchyValues: ["Style"],
            startedAt,
            execution,
            styles
        });
        const workbook = new Workbook();
        await workbook.xlsx.readFile(file);
        const summary = workbook.getWorksheet("Summary")!;
        expect(summary.getColumn("A").width).toBe(32);
        expect(summary.getColumn("B").width).toBe(80);
        expect(summary.getCell("A3").fill).toMatchObject({ fgColor: { argb: "FF123456" } });
        expect(summary.getCell("B4").font).toMatchObject({ name: "Arial", size: 15, italic: true });
        const failed = workbook.getWorksheet("Failed")!;
        const column = (failed.getRow(1).values as string[]).indexOf("Status");
        expect(column).toBeGreaterThan(0);
        expect(failed.getCell(1, column).fill).toMatchObject({ fgColor: { argb: "FFABCDEF" } });
        expect(failed.getCell(2, column).font).toMatchObject({
            name: "Arial",
            size: 10,
            bold: true,
            color: { argb: "FF990011" }
        });
        expect(failed.getCell(2, column).fill).toMatchObject({ fgColor: { argb: "FFFFDDDD" } });
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});

test("rejects invalid style values and unknown references", () => {
    for (const styles of [
        { ...reportingStyles, title: { fontColor: "red" } },
        { ...reportingStyles, title: { fontSize: 0 } },
        { ...reportingStyles, summaryColumnWidths: { A: 256 } },
        { ...reportingStyles, summaryBorder: { color: "red", style: "thin" as const } },
        { ...reportingStyles, summarySections: { unknown: {} } },
        { ...reportingStyles, evidenceFields: { unknown: {} } },
        {
            ...reportingStyles,
            worksheets: { "Missing Reporting Fields": { columns: { Typo: {} } } }
        }
    ]) {
        expect(() => validateReportingStyles(styles, evidenceFields, summarySchema)).toThrow(
            /style configuration is invalid/
        );
    }
});

test("applies shared failure and warning worksheet header styles", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "report-headers-"));
    try {
        const inputs = allSheetsDemoInputs();
        const execution = {
            ...inputs.execution,
            globalErrors: ["Example execution error"],
            warnings: ["Example reporting warning"]
        };
        const file = await generateWorkbook({
            runDirectory: directory,
            hierarchyValues: ["Style"],
            ...inputs,
            execution,
            styles: {
                ...reportingStyles,
                worksheetHeaders: {
                    failed: { backgroundColor: "#AA1122", fontColor: "#FFFFFF" },
                    warning: { backgroundColor: "#CC6600", fontColor: "#FFFFFF" }
                }
            }
        });
        const workbook = new Workbook();
        await workbook.xlsx.readFile(file);
        for (const [sheetName, color] of [
            ["Failed", "FFAA1122"],
            ["Data Validation Errors", "FFAA1122"],
            ["Framework Errors", "FFAA1122"],
            ["Execution Errors", "FFAA1122"],
            ["Data Validation Warnings", "FFCC6600"],
            ["Reporting Warnings", "FFCC6600"]
        ] as const) {
            const sheet = workbook.getWorksheet(sheetName)!;
            sheet.getRow(1).eachCell((cell) => {
                expect(cell.fill).toMatchObject({ fgColor: { argb: color } });
                expect(cell.font).toMatchObject({ color: { argb: "FFFFFFFF" } });
            });
        }
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});
