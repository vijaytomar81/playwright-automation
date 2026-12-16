import { constants } from "node:fs";
import { copyFile, lstat, stat } from "node:fs/promises";
import path from "node:path";

import { DATA_GENERATION_LOGS_FILE, reportingConfig } from "@config/execution/reporting.config";
import { hierarchyConfig } from "@config/execution/hierarchy.config";
import { FrameworkError } from "@framework/execution/errors/framework-error";
import { preserveNativeArtifacts } from "@framework/execution/lifecycle/post-execution";
import { resolveProjectDestination } from "@framework/execution/artifacts/artifact-paths";
import { collectScreenshots } from "@reporting/evidence/collect-screenshots";
import { generateWorkbook } from "@reporting/excel/generate-workbook";
import {
    readFrameworkDiagnostics,
    readPreparationDiagnostics
} from "@reporting/ingestion/execution-diagnostics";
import { generateAllureHtml, preserveAllureResults } from "@reporting/ingestion/native-allure";
import { readNativeResults } from "@reporting/ingestion/native-results";
import { formatDuration } from "@reporting/utils/format-duration";
import { readPreparationState } from "@framework/execution/lifecycle/preparation-state";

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
    const nativeArtifactsRoot = path.resolve(projectRoot, reportingConfig.destinations.artifacts);
    const dataGenerationReportPath = resolveProjectDestination(
        projectRoot,
        reportingConfig.destinations.dataGenerationLogs ?? DATA_GENERATION_LOGS_FILE,
        "dataGenerationLogs"
    );
    let execution: IngestedExecution | undefined;
    let screenshots: ScreenshotCollection | undefined;
    let allurePreserved = false;
    const operations: FinalizationOperation[] = [
        {
            name: "preserve-native-artifacts",
            execute: () => preserveNativeArtifacts(projectRoot, context, preparationFailed)
        },
        {
            name: "preserve-data-generation-report",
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
                        message: "The staged data-generation report must be a regular file."
                    });
                }
                await copyFile(
                    dataGenerationReportPath,
                    context.artifacts.dataGenerationLogs,
                    constants.COPYFILE_EXCL
                );
            }
        }
    ];
    if (allureResultsDirectory) {
        operations.push(
            {
                name: "preserve-allure-results",
                execute: async () => {
                    if (preparationFailed && !(await exists(allureResultsDirectory))) return;
                    await preserveAllureResults(
                        allureResultsDirectory,
                        context.artifacts.allureResults
                    );
                    allurePreserved = true;
                }
            },
            {
                name: "generate-allure-html",
                execute: async () => {
                    if (allurePreserved)
                        await generateAllureHtml(
                            context.artifacts.allureResults,
                            context.artifacts.allureReport
                        );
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
                        nativeArtifactsRoot
                    });
                }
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
                const frameworkErrors = (await exists(context.artifacts.frameworkErrorsStagingJson))
                    ? await readFrameworkDiagnostics(
                          context.artifacts.frameworkErrorsStagingJson,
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
        }
    );
    operations.push({
        name: "preserve-framework-logs",
        execute: async () => {
            const source = context.artifacts.frameworkErrorsStagingJson;
            let sourceStats;
            try {
                sourceStats = await lstat(source);
            } catch (cause) {
                if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") return;
                throw cause;
            }
            if (sourceStats.isSymbolicLink() || !sourceStats.isFile()) {
                throw new FrameworkError({
                    category: "reporting",
                    code: "INVALID_FRAMEWORK_LOGS",
                    message: "The staged framework logs must be a regular file."
                });
            }
            await copyFile(source, context.artifacts.frameworkErrorsJson, constants.COPYFILE_EXCL);
        }
    });
    return operations;
}
