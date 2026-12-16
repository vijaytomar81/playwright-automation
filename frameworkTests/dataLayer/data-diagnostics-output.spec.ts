import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    utimesSync,
    writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { expect, test } from "@playwright/test";

import {
    formatDataDiagnostics,
    formatIssueLocation,
    groupDiagnostics,
    persistDataDiagnostics,
    summarizeDiagnostics
} from "@data/utils/data-diagnostics-output";
import type { DataDiagnosticsReport } from "@data/utils/data-diagnostics-output";
import type { DataValidationIssue } from "@data/validation/validation.types";

test.describe("Data Layer diagnostics output", () => {
    test("shows the schema field and exact workbook cell in issue locations", () => {
        const location = formatIssueLocation({
            code: "DATA_TOOL_PAYLOAD_EMPTY",
            category: "case-values",
            severity: "warning",
            message: "PCW Tool payload is missing for this tool-based case.",
            sheetName: "CTM",
            caseId: "CTM_MOT001",
            cellAddress: "D146",
            schemaPath: "pcwMessage.payload",
            workbookPath: "testData/templates/toolBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx"
        } as DataValidationIssue & Record<string, unknown>);

        expect(location).toContain("D146");
        expect(location).toContain("field PCW Message / Payload");
    });

    test("groups diagnostics and generated files by source workbook", () => {
        const workbook = "testData/templates/toolBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx";
        const other = "testData/templates/formBasedData/Allianz/AZO/AZO_Home_TestData.xlsx";
        const output =
            "testData/generated/formBasedData/Allianz/AZO/Home/AZO_Home_DJ_TestData.json";
        const report: DataDiagnosticsReport = {
            version: 1,
            operation: "generation",
            status: "failed",
            createdAt: "2026-12-15T00:00:00Z",
            selection: { business: "Allianz" },
            summary: {
                workbooksExpected: 2,
                workbooksFound: 2,
                jsonFilesGenerated: 1,
                errorCount: 1,
                warningCount: 1
            },
            workbookPaths: [workbook, other],
            workbookOutputs: [{ workbookPath: other, outputPath: output }],
            generatedFiles: [{ channel: "DJ", path: output, caseCount: "3" }],
            diagnostics: {
                errors: [
                    {
                        code: "DATA_TOOL_NO_PAYLOAD_CASES",
                        category: "case-values",
                        severity: "error",
                        message: "No payloads.",
                        workbookPath: workbook,
                        channel: "CTM",
                        schemaPath: "pcwMessage.payload",
                        relatedLocations: [
                            { sheetName: "CTM", caseId: "CTM_MOT001", cellAddress: "D18" }
                        ]
                    }
                ],
                warnings: [
                    {
                        code: "DATA_CHANNEL_SHEET_MISSING",
                        category: "workbook-structure",
                        severity: "warning",
                        message: "The channel worksheet is missing.",
                        workbookPath: other,
                        channel: "CTM",
                        sheetName: "AZO_Home_CTM"
                    }
                ]
            }
        };
        const rendered = formatDataDiagnostics(report, process.cwd(), "reports/test.json", {
            color: false
        });
        expect(rendered).toContain("SUMMARY");
        expect(rendered).toContain(`1. ${workbook}`);
        expect(rendered).toContain("CTM  No JSON created");
        expect(rendered).toContain("1.1 CTM  No JSON created");
        expect(rendered).toContain("D18 (CTM_MOT001)");
        expect(rendered).toContain(`2. ${other}`);
        expect(rendered).toContain("2.1 DATA_CHANNEL_SHEET_MISSING");
        expect(rendered).toContain("Expected sheet    AZO_Home_CTM");
        expect(rendered).toContain("2.2 DJ  JSON created");
        expect(rendered).toContain("DJ  JSON created | 3 cases");
        expect(rendered).toContain(output);
        const colored = formatDataDiagnostics(report, process.cwd(), "reports/test.json", {
            color: true
        });
        expect(colored).toContain(
            "Success           \u001b[38;2;34;197;94m1\u001b[0m JSON file generated"
        );
        expect(colored).toContain("Warnings          \u001b[38;2;234;179;8m1\u001b[0m");
        expect(colored).toContain("Errors            \u001b[38;2;239;68;68m1\u001b[0m");
        const zero = formatDataDiagnostics(
            { ...report, summary: { ...report.summary, warningCount: 0 } },
            process.cwd(),
            "reports/test.json",
            { color: true }
        );
        expect(zero).toContain("Warnings          0\n");
        const missingWorkbookSheets = formatDataDiagnostics(
            {
                ...report,
                diagnostics: {
                    errors: [
                        {
                            code: "DATA_WORKBOOK_NO_CONFIGURED_CHANNELS",
                            category: "workbook-structure",
                            severity: "error",
                            message: "No configured channel worksheet was found in the workbook.",
                            workbookPath: workbook,
                            expectedChannels: ["DJ", "CTM"]
                        }
                    ],
                    warnings: []
                }
            },
            process.cwd(),
            "reports/test.json",
            { color: false }
        );
        expect(missingWorkbookSheets).toContain("Expected channels    DJ, CTM");
        const preparationMissingWorkbookSheets = formatDataDiagnostics(
            {
                ...report,
                operation: "preparation",
                diagnostics: {
                    errors: [
                        {
                            code: "DATA_WORKBOOK_NO_CONFIGURED_CHANNELS",
                            category: "workbook-structure",
                            severity: "error",
                            message: "No configured channel worksheet was found in the workbook.",
                            workbookPath: workbook,
                            expectedChannels: ["DJ"]
                        }
                    ],
                    warnings: []
                }
            },
            process.cwd(),
            "reports/test.json",
            { color: false }
        );
        expect(preparationMissingWorkbookSheets).toContain("Expected channels    DJ");
    });

    test("prints a readable summary and persists all diagnostics as valid JSON", () => {
        const projectRoot = mkdtempSync(path.join(tmpdir(), "data-diagnostics-"));
        try {
            const diagnostics = [
                {
                    code: "DATA_CASE_ID_DUPLICATE_SUFFIXED",
                    category: "case-values" as const,
                    severity: "warning" as const,
                    message: "A duplicate case ID received a suffix.",
                    business: "Allianz",
                    brand: "AZO",
                    product: "Motor",
                    channel: "CNF",
                    sheetName: "CNF",
                    caseId: "MOT001",
                    cellAddress: "D1"
                }
            ];
            const baseReport = {
                operation: "generation" as const,
                status: "completed_with_warnings" as const,
                selection: { business: "Allianz", brand: "AZO" },
                summary: {
                    workbooksExpected: 2,
                    workbooksFound: 2,
                    jsonFilesGenerated: 4,
                    ...summarizeDiagnostics(diagnostics)
                },
                generatedFiles: [
                    {
                        business: "Allianz",
                        brand: "AZO",
                        product: "Motor",
                        channel: "CNF",
                        path: "testData/generated/Allianz/AZO/Motor/AZO_Motor_CNF_TestData.json"
                    }
                ],
                diagnostics: groupDiagnostics(diagnostics)
            };

            const reportPath = persistDataDiagnostics(projectRoot, baseReport);
            const report = JSON.parse(readFileSync(reportPath, "utf8")) as DataDiagnosticsReport;
            const consoleOutput = formatDataDiagnostics(report, projectRoot, reportPath);
            const workbookOutput = formatDataDiagnostics(
                {
                    ...report,
                    workbookPaths: ["testData/templates/example.xlsx"],
                    workbookOutputs: []
                },
                projectRoot,
                reportPath
            );
            const coloredOutput = formatDataDiagnostics(report, projectRoot, reportPath, {
                color: true
            });
            const partialFailureOutput = formatDataDiagnostics(
                {
                    ...report,
                    status: "failed",
                    failureReason: "Some hierarchy combinations failed.",
                    diagnostics: {
                        ...report.diagnostics,
                        errors: [
                            {
                                category: "workbook-structure",
                                code: "DATA_WORKBOOK_INVALID",
                                severity: "error",
                                message: "The workbook could not be processed.",
                                relatedLocations: [
                                    {
                                        sheetName: "CTM",
                                        caseId: "CTM_MOT001",
                                        cellAddress: "D18"
                                    }
                                ]
                            }
                        ]
                    }
                },
                projectRoot,
                reportPath,
                { color: true }
            );

            expect(report.diagnostics.warnings).toHaveLength(1);
            expect(report.diagnostics.errors).toEqual([]);
            expect(report.summary).toMatchObject({ warningCount: 1, errorCount: 0 });
            expect(consoleOutput).toContain("Data generation completed with warnings");
            expect(consoleOutput).toContain("Workbooks: 2 expected, 2 found");
            expect(consoleOutput).toContain(
                "[DATA_CASE_ID_DUPLICATE_SUFFIXED] Allianz / AZO / Motor / CNF"
            );
            expect(consoleOutput).toContain("Diagnostics report: reports/data-preparation/");
            expect(workbookOutput).toContain("Diagnostics report: reports/data-preparation/");
            expect(consoleOutput.trimStart()).not.toMatch(/^\{/);
            expect(coloredOutput).toContain(
                "\u001b[38;2;234;179;8mData generation completed with warnings\u001b[0m"
            );
            expect(coloredOutput).toContain("\u001b[38;2;234;179;8mWarnings:\u001b[0m");
            expect(coloredOutput).not.toContain("\u001b[38;2;239;68;68mErrors:\u001b[0m");
            expect(partialFailureOutput).toContain(
                "Data generation completed with errors (partial results)"
            );
            expect(partialFailureOutput).toContain(
                "\u001b[38;2;34;197;94mJSON files generated: 4\u001b[0m"
            );
            expect(partialFailureOutput).toContain(
                "\u001b[38;2;34;197;94mGenerated files:\u001b[0m"
            );
            expect(partialFailureOutput).toContain(
                "\u001b[38;2;34;197;94m- Allianz / AZO / Motor / CNF: testData/generated/Allianz/AZO/Motor/AZO_Motor_CNF_TestData.json\u001b[0m"
            );
            expect(partialFailureOutput).toContain("Missing payloads: CTM!D18 (case CTM_MOT001)");
            expect(readFileSync(reportPath, "utf8")).not.toContain("\u001b[");
        } finally {
            rmSync(projectRoot, { recursive: true, force: true });
        }
    });

    test("removes expired diagnostic reports and preserves unrelated files", () => {
        const projectRoot = mkdtempSync(path.join(tmpdir(), "data-diagnostics-retention-"));
        const reportDirectory = path.join(projectRoot, "reports", "data-preparation");
        const expiredReport = path.join(
            reportDirectory,
            "20200101_010203_004_data-generation.json"
        );
        const unrelatedFile = path.join(reportDirectory, "keep.txt");
        const oldTime = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000);

        try {
            mkdirSync(reportDirectory, { recursive: true });
            writeFileSync(expiredReport, "{}", "utf8");
            writeFileSync(unrelatedFile, "keep", "utf8");
            utimesSync(expiredReport, oldTime, oldTime);

            const reportPath = persistDataDiagnostics(projectRoot, {
                operation: "generation",
                status: "completed",
                selection: {},
                summary: {},
                diagnostics: { errors: [], warnings: [] }
            });

            expect(existsSync(expiredReport)).toBe(false);
            expect(existsSync(unrelatedFile)).toBe(true);
            expect(existsSync(reportPath)).toBe(true);
        } finally {
            rmSync(projectRoot, { recursive: true, force: true });
        }
    });

    test("overwrites a stable data-generation report when an output path is supplied", () => {
        const projectRoot = mkdtempSync(path.join(tmpdir(), "data-generation-staging-"));
        const reportPath = path.join(projectRoot, "data-generation-logs.json");
        const diagnostics = { errors: [], warnings: [] };

        try {
            expect(
                persistDataDiagnostics(
                    projectRoot,
                    {
                        operation: "generation",
                        status: "completed",
                        selection: {},
                        summary: { jsonFilesGenerated: 1 },
                        diagnostics
                    },
                    { outputPath: reportPath }
                )
            ).toBe(reportPath);
            persistDataDiagnostics(
                projectRoot,
                {
                    operation: "generation",
                    status: "completed_with_warnings",
                    selection: { channel: "DJ" },
                    summary: { jsonFilesGenerated: 2, warningCount: 1 },
                    diagnostics
                },
                { outputPath: reportPath }
            );

            const report = JSON.parse(readFileSync(reportPath, "utf8")) as DataDiagnosticsReport;
            expect(report).toMatchObject({
                operation: "generation",
                status: "completed_with_warnings",
                selection: { channel: "DJ" },
                summary: { jsonFilesGenerated: 2, warningCount: 1 }
            });
            expect(existsSync(path.join(projectRoot, "reports", "data-preparation"))).toBe(false);
        } finally {
            rmSync(projectRoot, { recursive: true, force: true });
        }
    });
});
