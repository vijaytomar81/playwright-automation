import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { expect, test } from "@playwright/test";

import {
    formatDataDiagnostics,
    groupDiagnostics,
    persistDataDiagnostics,
    summarizeDiagnostics
} from "@data/utils/data-diagnostics-output";
import type { DataDiagnosticsReport } from "@data/utils/data-diagnostics-output";

test.describe("Data Layer diagnostics output", () => {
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

            expect(report.diagnostics.warnings).toHaveLength(1);
            expect(report.diagnostics.errors).toEqual([]);
            expect(report.summary).toMatchObject({ warningCount: 1, errorCount: 0 });
            expect(consoleOutput).toContain("Data generation completed with warnings");
            expect(consoleOutput).toContain("Workbooks: 2 expected, 2 found");
            expect(consoleOutput).toContain(
                "[DATA_CASE_ID_DUPLICATE_SUFFIXED] Allianz / AZO / Motor / CNF"
            );
            expect(consoleOutput).toContain("Diagnostics report: reports/data-preparation/");
            expect(consoleOutput.trimStart()).not.toMatch(/^\{/);
        } finally {
            rmSync(projectRoot, { recursive: true, force: true });
        }
    });
});
