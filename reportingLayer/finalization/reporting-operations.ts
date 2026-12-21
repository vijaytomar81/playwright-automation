import { lstat, readFile, rm, stat, writeFile } from "node:fs/promises";
import { hierarchyConfig } from "@config/execution/hierarchy.config";
import { FrameworkError } from "@framework/execution/errors/framework-error";
import { publishGeneratedTestData } from "./publish-generated-test-data";
import {
    createErrorRecord,
    createWarningRecord,
    persistErrorRecord,
    reportErrorToConsole,
    reportWarningToConsole
} from "@framework/execution/errors/error-reporter";
import { collectScreenshots } from "@reporting/evidence/collect-screenshots";
import { generateWorkbook } from "@reporting/excel/generate-workbook";
import {
    readFrameworkDiagnostics,
    readPreparationDiagnostics
} from "@reporting/ingestion/execution-diagnostics";
import { generateAllureHtml } from "@reporting/ingestion/native-allure";
import { readNativeResults } from "@reporting/ingestion/native-results";
import { summarizeExecution } from "@reporting/ingestion/execution-summary";
import type { ExecutionOutcomeSummary } from "@reporting/ingestion/execution-summary";
import { renderEmailBody } from "@reporting/email/render-email-body";
import { formatDuration } from "@reporting/utils/format-duration";
import { readPreparationState } from "@framework/execution/lifecycle/preparation-state";
import { publishDefaultReports } from "./publish-default-reports";

import type { FullResult } from "@playwright/test/reporter";
import type { RunContext } from "@framework/execution/context/context.types";
import type { FinalizationOperation } from "@framework/execution/lifecycle/post-execution";
import type { ScreenshotCollection } from "@reporting/evidence/collect-screenshots";
import type { IngestedExecution } from "@reporting/ingestion/native-results";

export interface ReportingOperationsOptions {
    readonly projectRoot: string;
    readonly context: RunContext;
    readonly result: FullResult;
    readonly preparationFailed: boolean;
    readonly allureResultsDirectory?: string;
}

async function exists(file: string): Promise<boolean> {
    try {
        await stat(file);
        return true;
    } catch (cause) {
        if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") return false;
        throw cause;
    }
}

/** Operations run in order after the native reporters have finished writing. */
export function reportingOperations(
    options: ReportingOperationsOptions
): readonly FinalizationOperation[] {
    const { projectRoot, context, result, preparationFailed, allureResultsDirectory } = options;
    const dataGenerationReportPath = context.artifacts.dataGenerationLogs;
    const nativeArtifactsRoot = context.artifacts.testResults;
    let execution: IngestedExecution | undefined;
    let executionSummary: ExecutionOutcomeSummary | undefined;
    let screenshots: ScreenshotCollection | undefined;
    let allurePreserved = false;
    const allureReportPath = context.artifacts.allureReport;
    const operations: FinalizationOperation[] = [
        {
            name: "validate-run-data-artifacts",
            execute: async () => {
                if (context.operationScope !== "automation") return;
                if (readPreparationState()?.reportPath !== dataGenerationReportPath) return;
                let sourceStats;
                try {
                    sourceStats = await lstat(dataGenerationReportPath);
                } catch (cause) {
                    if (cause instanceof Error && "code" in cause && cause.code === "ENOENT")
                        return;
                    throw cause;
                }
                if (sourceStats.isSymbolicLink() || !sourceStats.isFile()) {
                    throw new FrameworkError({
                        category: "reporting",
                        code: "INVALID_DATA_GENERATION_REPORT",
                        message: "The run's data-generation report must be a regular file."
                    });
                }
            }
        },
        {
            name: "publish-generated-test-data",
            execute: async () => {
                if (
                    context.operationScope !== "automation" ||
                    readPreparationState()?.reportPath !== dataGenerationReportPath
                )
                    return;
                const report: unknown = JSON.parse(
                    await readFile(dataGenerationReportPath, "utf8")
                );
                await publishGeneratedTestData({
                    report,
                    projectRoot,
                    runDirectory: context.artifacts.runDirectory,
                    runId: context.identity.runId
                });
            }
        }
    ];
    if (allureResultsDirectory) {
        operations.push(
            {
                name: "validate-allure-results",
                execute: async () => {
                    if (preparationFailed && !(await exists(context.artifacts.allureResults)))
                        return;
                    const results = await lstat(context.artifacts.allureResults).catch(
                        (cause: unknown) => {
                            if (
                                cause instanceof Error &&
                                "code" in cause &&
                                cause.code === "ENOENT"
                            )
                                return undefined;
                            throw cause;
                        }
                    );
                    if (!results) return;
                    if (results.isSymbolicLink() || !results.isDirectory()) {
                        throw new FrameworkError({
                            category: "reporting",
                            code: "INVALID_ALLURE_RESULTS",
                            message: "The run's Allure results directory is invalid."
                        });
                    }
                    allurePreserved = true;
                }
            },
            {
                name: "generate-allure-html",
                execute: async () => {
                    if (!allurePreserved) {
                        await reportAllureWarning(
                            context,
                            "ALLURE_RESULTS_UNAVAILABLE",
                            "The Allure HTML report was not generated because no Allure results were preserved."
                        );
                        return;
                    }

                    try {
                        await rm(allureReportPath, { recursive: true, force: true });
                        const generated = await generateAllureHtml(
                            context.artifacts.allureResults,
                            allureReportPath
                        );
                        if (!generated) {
                            await reportAllureWarning(
                                context,
                                "ALLURE_CLI_UNAVAILABLE",
                                "The Allure HTML report was not generated because the Allure CLI is unavailable."
                            );
                            return;
                        }

                        const generatedReport = await lstat(allureReportPath);
                        if (generatedReport.isSymbolicLink() || !generatedReport.isDirectory()) {
                            throw new FrameworkError({
                                category: "reporting",
                                code: "INVALID_ALLURE_HTML_REPORT",
                                message: "The generated Allure HTML report directory is invalid."
                            });
                        }
                    } catch (cause) {
                        const error =
                            cause instanceof FrameworkError
                                ? cause
                                : new FrameworkError({
                                      category: "reporting",
                                      code: "ALLURE_HTML_GENERATION_FAILED",
                                      message:
                                          "The Allure HTML report could not be generated or preserved.",
                                      cause
                                  });
                        await reportAllureWarning(context, error.code, error.message, error);
                    }
                }
            }
        );
    }
    operations.push(
        {
            name: "read-native-results",
            execute: async () => {
                if (!preparationFailed) {
                    execution = await readNativeResults(context.artifacts.nativeJson, {
                        attachmentRoot: context.artifacts.testResults,
                        nativeArtifactsRoot: context.artifacts.testResults
                    });
                }
            }
        },
        {
            name: "summarize-execution-outcomes",
            execute: () => {
                executionSummary = summarizeExecution(execution?.records ?? []);
            }
        },
        {
            name: "collect-screenshots",
            execute: async () => {
                if (execution)
                    screenshots = await collectScreenshots(execution.records, {
                        runDirectory: context.artifacts.runDirectory,
                        nativeArtifactsRoot,
                        preservedArtifactsRoot: context.artifacts.testResults
                    });
            }
        },
        {
            name: "generate-execution-workbook",
            execute: async () => {
                if (!preparationFailed && !execution) {
                    throw new FrameworkError({
                        category: "reporting",
                        code: "MISSING_INGESTED_RESULTS",
                        message: "The execution workbook requires native results."
                    });
                }
                const preparation = readPreparationState();
                const data = preparation?.reportPath
                    ? await readPreparationDiagnostics(preparation.reportPath)
                    : undefined;
                const frameworkErrors = (await exists(context.artifacts.frameworkErrorsJson))
                    ? await readFrameworkDiagnostics(
                          context.artifacts.frameworkErrorsJson,
                          context.identity.runId
                      )
                    : [];
                const parameters = context.resolvedParameters;
                const hierarchyValues =
                    context.operationScope === "framework"
                        ? ["Framework"]
                        : hierarchyConfig.levels.flatMap(({ name }) => {
                              const value = parameters.hierarchy.parameters[name]?.value;
                              return value ? [value] : [];
                          });
                await generateWorkbook({
                    runDirectory: context.artifacts.runDirectory,
                    hierarchyValues,
                    startedAt: context.identity.startedAt,
                    execution,
                    executionSummary,
                    screenshots,
                    diagnostics: { preparation: data, frameworkErrors },
                    summaryValues: {
                        environment: parameters.environment?.value,
                        mode: process.env.CI ? "CI" : "Local",
                        approach: parameters.approach.value,
                        startedAt: result.startTime.toISOString(),
                        finishedAt: new Date(
                            result.startTime.getTime() + result.duration
                        ).toISOString(),
                        duration: formatDuration(result.duration),
                        playwrightReport: (await exists(context.artifacts.playwrightReport))
                            ? context.artifacts.playwrightReport
                            : undefined,
                        allureReport: (await exists(context.artifacts.allureReport))
                            ? context.artifacts.allureReport
                            : undefined
                    }
                });
            }
        },
        {
            name: "generate-email-body",
            execute: async () => {
                if (!executionSummary) {
                    executionSummary = summarizeExecution(execution?.records ?? []);
                }
                const parameters = context.resolvedParameters;
                const hierarchyValues =
                    context.operationScope === "framework"
                        ? ["Framework"]
                        : hierarchyConfig.levels.flatMap(({ name }) => {
                              const value = parameters.hierarchy.parameters[name]?.value;
                              return value ? [value] : [];
                          });
                const target = hierarchyValues.join(" / ") || "Framework";
                const environment = parameters.environment?.value;
                const details = [
                    { label: "Target", value: target },
                    ...(environment ? [{ label: "Environment", value: environment }] : []),
                    { label: "Mode", value: process.env.CI ? "CI" : "Local" },
                    { label: "Approach", value: parameters.approach.value },
                    { label: "Run ID", value: context.identity.runId },
                    { label: "Started", value: result.startTime.toISOString() },
                    { label: "Duration", value: formatDuration(result.duration) }
                ];
                const html = await renderEmailBody({
                    runTitle: `${target}${environment ? ` on ${environment}` : ""}`,
                    runId: context.identity.runId,
                    resultStatus: result.status,
                    details,
                    summary: executionSummary
                });
                await writeFile(context.artifacts.emailBody, html, {
                    encoding: "utf8",
                    flag: "wx"
                });
            }
        }
    );
    operations.push({
        name: "publish-default-reports",
        execute: async () => {
            if (result.status === "interrupted") return;
            await publishDefaultReports({
                projectRoot,
                context,
                includeAllure: await exists(context.artifacts.allureReport)
            });
            console.log(
                "\nTo open last HTML report run:\n\nnpx playwright show-report playwright-report\n"
            );
        }
    });
    return operations;
}

async function reportAllureWarning(
    context: RunContext,
    code: string,
    message: string,
    cause?: FrameworkError
): Promise<void> {
    const warning = new FrameworkError({
        category: "reporting",
        code,
        message,
        details: cause ? { originalErrorCode: cause.code } : {},
        cause
    });
    const record = createWarningRecord(warning, context.identity.runId);
    reportWarningToConsole(record);
    try {
        await persistErrorRecord(record, {
            json: context.artifacts.frameworkErrorsJson
        });
    } catch (persistenceCause) {
        const error =
            persistenceCause instanceof FrameworkError
                ? persistenceCause
                : new FrameworkError({
                      category: "reporting",
                      code: "FRAMEWORK_ERROR_PERSISTENCE_FAILED",
                      message: "Unable to persist the Allure HTML warning.",
                      cause: persistenceCause
                  });
        reportErrorToConsole(createErrorRecord(error, context.identity.runId));
    }
}
