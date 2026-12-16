import { parseNativeResults } from "@reporting/ingestion/native-results";

import type { DataDiagnosticsReport } from "@data/utils/data-diagnostics-output";
import type { WorkbookDiagnostics } from "@reporting/excel/generate-workbook";

export const demoSheetNames = [
    "Summary",
    "All",
    "Passed",
    "Failed",
    "Skipped",
    "Missing Reporting Fields",
    "Data Preparation",
    "Data Generation",
    "Data Validation Errors",
    "Data Validation Warnings",
    "Framework Errors"
];

/** Representative reporting inputs for the opt-in workbook example. */
export function allSheetsDemoInputs(): {
    startedAt: string;
    execution: ReturnType<typeof parseNativeResults>;
    diagnostics: WorkbookDiagnostics;
} {
    const startedAt = "2026-12-15T12:00:00.000Z";
    const execution = parseNativeResults({
        suites: [
            {
                specs: ["passed", "failed", "skipped"].map((status, index) => ({
                    id: `demo-${index}`,
                    title: `Example ${status} test`,
                    file: "reporting-demo.spec.ts",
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
                                    duration: 60_000,
                                    startTime: startedAt,
                                    workerIndex: 0,
                                    attachments:
                                        status === "passed"
                                            ? [
                                                  {
                                                      name: "evidence:DemoUnmappedField",
                                                      contentType: "text/plain",
                                                      body: Buffer.from("Example value").toString(
                                                          "base64"
                                                      )
                                                  }
                                              ]
                                            : [],
                                    ...(status === "failed"
                                        ? { error: { message: "Example test failure" } }
                                        : {})
                                }
                            ]
                        }
                    ]
                }))
            }
        ],
        errors: [],
        stats: { startTime: startedAt, duration: 60_000 }
    });
    const preparation: DataDiagnosticsReport = {
        version: 1,
        operation: "preparation",
        status: "failed",
        createdAt: startedAt,
        selection: { business: "Allianz", product: "Motor" },
        summary: { errorCount: 1 },
        preparedFiles: ["example-partial.json"],
        diagnostics: {
            errors: [
                {
                    code: "DEMO_MISSING_WORKBOOK",
                    severity: "error",
                    category: "workbook-structure",
                    message: "Example workbook is missing.",
                    product: "Motor"
                }
            ],
            warnings: []
        }
    };
    const generation: DataDiagnosticsReport = {
        version: 1,
        operation: "generation",
        status: "completed_with_warnings",
        createdAt: startedAt,
        selection: { product: "Motor" },
        summary: { jsonFilesGenerated: 1 },
        generatedFiles: [{ outputPath: "example-generated.json" }],
        diagnostics: {
            errors: [],
            warnings: [
                {
                    code: "DEMO_REVIEW_VALUE",
                    severity: "warning",
                    category: "case-values",
                    message: "Example value requires review.",
                    caseId: "DEMO-001"
                }
            ]
        }
    };
    return {
        startedAt,
        execution,
        diagnostics: {
            preparation,
            generation,
            frameworkErrors: [
                {
                    runId: "ReportingDemo",
                    createdAt: startedAt,
                    category: "initialization",
                    code: "DEMO_FRAMEWORK_ERROR",
                    message: "Example framework diagnostic.",
                    details: {}
                }
            ]
        }
    };
}
