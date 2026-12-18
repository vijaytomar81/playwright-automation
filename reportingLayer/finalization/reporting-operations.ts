import { constants } from "node:fs";
import { copyFile, cp, lstat, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { reportingConfig } from "@config/execution/reporting.config";
import { hierarchyConfig } from "@config/execution/hierarchy.config";
import { FrameworkError } from "@framework/execution/errors/framework-error";
import { resolveProjectDestination } from "@framework/execution/artifacts/artifact-paths";
import { publishGeneratedTestData } from "./publish-generated-test-data";
import {
    createErrorRecord,
    createWarningRecord,
    persistErrorRecord,
    reportErrorToConsole,
    reportWarningToConsole
} from "@framework/execution/errors/error-reporter";
import { preserveNativeArtifacts } from "@framework/execution/lifecycle/post-execution";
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
    const stagingPath = (destination: string, parameter: string): string =>
        resolveProjectDestination(context.artifacts.stagingDirectory, destination, parameter);
    const nativeArtifactsRoot = stagingPath(
        reportingConfig.destinations.artifacts.path,
        "testResultsStaging"
    );
    const dataGenerationReportPath = stagingPath(
        reportingConfig.destinations.dataGenerationLogs.path,
        "dataGenerationLogsStaging"
    );
    let execution: IngestedExecution | undefined;
    let screenshots: ScreenshotCollection | undefined;
    let allurePreserved = false;
    const allureReportStaging = stagingPath(
        reportingConfig.destinations.allureReport.path,
        "allureReportStaging"
    );
    const generatedDataStaging = stagingPath(
        reportingConfig.destinations.testData.path,
        "generatedDataStaging"
    );
    const frameworkErrorsStaging = stagingPath(
        reportingConfig.destinations.frameworkErrors.path,
        "frameworkErrorsStaging"
    );
    const allureResultsStaging = stagingPath(
        reportingConfig.destinations.allureResults.path,
        "allureResultsStaging"
    );
    const operations: FinalizationOperation[] = [
        {
            name: "preserve-native-artifacts",
            execute: () => preserveNativeArtifacts(projectRoot, context, preparationFailed)
        },
        {
            name: "preserve-data-generation-report",
            execute: async () => {
                if (context.operationScope !== "automation") return;
                const dataStats = await lstat(generatedDataStaging).catch((cause: unknown) => {
                    if (cause instanceof Error && "code" in cause && cause.code === "ENOENT")
                        return undefined;
                    throw cause;
                });
                if (dataStats) {
                    if (dataStats.isSymbolicLink() || !dataStats.isDirectory()) {
                        throw new FrameworkError({
                            category: "reporting",
                            code: "INVALID_GENERATED_DATA_DIRECTORY",
                            message:
                                "The generated data staging destination must be a physical directory."
                        });
                    }
                    await cp(generatedDataStaging, context.artifacts.testData, {
                        recursive: true,
                        force: false,
                        errorOnExist: true
                    });
                }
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
                const sourceRoot = path
                    .relative(projectRoot, generatedDataStaging)
                    .split(path.sep)
                    .join("/");
                const destinationRoot = path
                    .relative(projectRoot, context.artifacts.testData)
                    .split(path.sep)
                    .join("/");
                const report: unknown = JSON.parse(
                    await readFile(dataGenerationReportPath, "utf8")
                );
                await mkdir(path.dirname(context.artifacts.dataGenerationLogs), {
                    recursive: true
                });
                await writeFile(
                    context.artifacts.dataGenerationLogs,
                    `${JSON.stringify(rewriteGeneratedDataPaths(report, sourceRoot, destinationRoot), null, 2)}\n`,
                    { encoding: "utf8", flag: "wx" }
                );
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
                    stagingDirectory: context.artifacts.stagingDirectory,
                    invocationId: context.artifacts.invocationId
                });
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
                        allureResultsDirectory ?? allureResultsStaging,
                        context.artifacts.allureResults
                    );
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
                        // Every invocation generates HTML in its own staging destination.
                        await rm(allureReportStaging, { recursive: true, force: true });
                        const generated = await generateAllureHtml(
                            context.artifacts.allureResults,
                            allureReportStaging
                        );
                        if (!generated) {
                            await reportAllureWarning(
                                context,
                                "ALLURE_CLI_UNAVAILABLE",
                                "The Allure HTML report was not generated because the Allure CLI is unavailable."
                            );
                            return;
                        }

                        const generatedReport = await lstat(allureReportStaging);
                        if (generatedReport.isSymbolicLink() || !generatedReport.isDirectory()) {
                            throw new FrameworkError({
                                category: "reporting",
                                code: "INVALID_ALLURE_HTML_REPORT",
                                message: "The generated Allure HTML report directory is invalid."
                            });
                        }
                        await cp(allureReportStaging, context.artifacts.allureReport, {
                            recursive: true,
                            force: false,
                            errorOnExist: true
                        });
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
                const frameworkErrors = (await exists(frameworkErrorsStaging))
                    ? await readFrameworkDiagnostics(frameworkErrorsStaging, context.identity.runId)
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
            const source = frameworkErrorsStaging;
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
            await mkdir(path.dirname(context.artifacts.frameworkErrorsJson), { recursive: true });
            await copyFile(source, context.artifacts.frameworkErrorsJson, constants.COPYFILE_EXCL);
        }
    });
    return operations;
}

function rewriteGeneratedDataPaths(
    value: unknown,
    sourceRoot: string,
    destinationRoot: string
): unknown {
    if (typeof value === "string") {
        return value === sourceRoot || value.startsWith(`${sourceRoot}/`)
            ? `${destinationRoot}${value.slice(sourceRoot.length)}`
            : value;
    }
    if (Array.isArray(value)) {
        return value.map((child) => rewriteGeneratedDataPaths(child, sourceRoot, destinationRoot));
    }
    if (value !== null && typeof value === "object") {
        return Object.fromEntries(
            Object.entries(value).map(([key, child]) => [
                key,
                rewriteGeneratedDataPaths(child, sourceRoot, destinationRoot)
            ])
        );
    }
    return value;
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
            json: resolveProjectDestination(
                context.artifacts.stagingDirectory,
                reportingConfig.destinations.frameworkErrors.path,
                "frameworkErrorsStaging"
            )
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
