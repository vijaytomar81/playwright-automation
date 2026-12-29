import { existsSync } from "node:fs";
import path from "node:path";

import { reportingConfig } from "@config/execution/reporting.config";
import { resolveProjectDestination } from "../artifacts/artifact-paths";
import { productSchemas } from "@data/schemas/product-schemas";
import type { DataMode } from "@data/types/dataLayer.types";
import { resolveChannelModes } from "@data/utils/data-mode-resolver";
import { resolveDataHierarchyScopes } from "@data/utils/hierarchy-channels";
import { resolveDataWorkbookTargets } from "@data/utils/data-workbook-discovery";
import { recordValidationIssue } from "@data/validation/validation-rules";
import type { DataValidationIssue } from "@data/validation/validation.types";
import {
    formatDataDiagnostics,
    groupDiagnostics,
    persistDataDiagnostics as writeDataDiagnostics,
    summarizeDiagnostics
} from "@data/utils/data-diagnostics-output";
import type {
    DataDiagnosticsReport,
    DataDiagnosticsStatus
} from "@data/utils/data-diagnostics-output";

import { FrameworkError } from "../errors/framework-error";
import type { ConfigurationContext } from "../context/context.types";
import type { FailedPreparationChannel, PreparedDataFile } from "./preparation-state";
import {
    collectFailedChannels,
    copySharedDataForRun,
    hasChannelErrors,
    resolveOutputPath,
    resolveRootPairs,
    runGenerator,
    validateExistingFile
} from "./data-preparation.helpers";

export interface ExecutionDataPreparationResult {
    readonly reportPath: string;
    readonly failed: boolean;
    readonly failedChannels: readonly FailedPreparationChannel[];
    readonly preparedDataFiles: readonly PreparedDataFile[];
}

/** Prepare and validate hierarchy data before Playwright loads test files. */
export function prepareExecutionData(
    projectRoot: string,
    configuration: ConfigurationContext,
    options: {
        readonly diagnosticsReportPath?: string;
        readonly generatedDataRoot?: string;
    } = {}
): ExecutionDataPreparationResult | undefined {
    if (configuration.operationScope !== "automation") return undefined;

    const selection = Object.fromEntries(
        Object.entries(configuration.resolvedParameters.hierarchy.parameters).map(
            ([name, parameter]) => [name, parameter?.value]
        )
    );
    const scopes = resolveDataHierarchyScopes(selection);
    const policy = configuration.resolvedParameters.generateData.value;
    const requestedDataMode = configuration.resolvedParameters.dataMode.value;
    const stableReportPath =
        options.diagnosticsReportPath ??
        resolveProjectDestination(
            projectRoot,
            reportingConfig.destinations.dataGenerationLogs.path,
            "dataGenerationLogs"
        );
    const executionMode = configuration.resolvedParameters.mode.value === "execution";
    const rootPairs = resolveRootPairs(projectRoot, options.generatedDataRoot);
    const issues: DataValidationIssue[] = [];
    const preparedFiles = new Set<string>();
    const selectedChannels = new Map<
        string,
        {
            readonly business: string;
            readonly brand: string;
            readonly product: string;
            readonly channel: string;
            readonly dataMode: DataMode;
            readonly outputPaths: Set<string>;
        }
    >();
    const generatedFiles: Array<Readonly<Record<string, string>>> = [];
    const generatedWorkbookOutputs: Array<{ workbookPath: string; outputPath: string }> = [];
    const allWorkbookPaths = new Set<string>();
    let expectedWorkbookCount = 0;
    let discoveredWorkbookCount = 0;
    let generationRequested = policy === "generate";

    for (const rootPair of rootPairs) {
        for (const scope of scopes) {
            const schema = productSchemas[scope.product];
            if (!schema) {
                recordValidationIssue(issues, "DATA_PRODUCT_SCHEMA_MISSING", {
                    message: `No data schema is configured for product '${scope.product}'.`,
                    business: scope.business,
                    brand: scope.brand,
                    product: scope.product
                });
                continue;
            }

            const channelModes = resolveChannelModes(scope, requestedDataMode);
            for (const dataMode of Object.keys(channelModes) as DataMode[]) {
                const channels = channelModes[dataMode];
                if (channels.length === 0) continue;
                const modeScope = Object.freeze({ ...scope, channels, selectedChannels: channels });
                const modeInputRoot = path.join(rootPair.inputRoot, dataMode);
                const modeOutputRoot = path.join(rootPair.outputRoot, dataMode);
                const sharedModeOutputRoot = path.join(rootPair.sharedOutputRoot, dataMode);
                const workbookPaths = [
                    ...new Set(
                        resolveDataWorkbookTargets(modeInputRoot, modeScope).map(
                            ({ workbookPath }) => workbookPath
                        )
                    )
                ];
                expectedWorkbookCount += workbookPaths.length;
                const discoveredWorkbookPaths = workbookPaths.filter((workbookPath) =>
                    existsSync(workbookPath)
                );
                discoveredWorkbookCount += discoveredWorkbookPaths.length;
                discoveredWorkbookPaths.forEach((workbookPath) =>
                    allWorkbookPaths.add(
                        path.relative(projectRoot, workbookPath).split(path.sep).join("/")
                    )
                );

                for (const channel of channels) {
                    const outputPath = resolveOutputPath(modeOutputRoot, modeScope, channel);
                    const sharedOutputPath = resolveOutputPath(
                        sharedModeOutputRoot,
                        modeScope,
                        channel
                    );
                    const channelKey = JSON.stringify([
                        scope.business,
                        scope.brand,
                        scope.product,
                        channel,
                        dataMode
                    ]);
                    const channelSelection = selectedChannels.get(channelKey) ?? {
                        business: scope.business,
                        brand: scope.brand,
                        product: scope.product,
                        channel,
                        dataMode,
                        outputPaths: new Set<string>()
                    };
                    channelSelection.outputPaths.add(outputPath);
                    selectedChannels.set(channelKey, channelSelection);
                    const expectedWorkbookPath = resolveDataWorkbookTargets(
                        modeInputRoot,
                        modeScope,
                        [channel]
                    )[0]?.workbookPath;
                    if (
                        policy !== "generate" &&
                        outputPath !== sharedOutputPath &&
                        !existsSync(outputPath) &&
                        existsSync(sharedOutputPath)
                    ) {
                        if (!copySharedDataForRun(sharedOutputPath, outputPath)) {
                            recordValidationIssue(issues, "JSON_FILE_UNREADABLE", {
                                message: "The existing generated data must be a regular file.",
                                outputPath: sharedOutputPath,
                                business: scope.business,
                                brand: scope.brand,
                                product: scope.product,
                                channel,
                                dataMode
                            });
                            continue;
                        }
                    }

                    const shouldGenerate =
                        policy === "generate" ||
                        (policy === "reuseOrGenerate" && !existsSync(outputPath));

                    if (!shouldGenerate) {
                        const valid = validateExistingFile({
                            outputPath,
                            schema,
                            channels,
                            context: {
                                business: scope.business,
                                brand: scope.brand,
                                product: scope.product
                            },
                            channel,
                            dataMode,
                            issues
                        });
                        if (valid) preparedFiles.add(outputPath);
                        continue;
                    }

                    generationRequested = true;
                    if (discoveredWorkbookPaths.length === 0) {
                        recordValidationIssue(issues, "DATA_WORKBOOK_MISSING", {
                            message:
                                "No input workbook was found for this hierarchy combination; this output was skipped.",
                            workbookPath: expectedWorkbookPath,
                            outputPath,
                            business: scope.business,
                            brand: scope.brand,
                            product: scope.product,
                            channel,
                            dataMode
                        });
                        continue;
                    }

                    const generated = runGenerator({
                        projectRoot,
                        scope,
                        channel,
                        dataMode,
                        rootPair,
                        ...(executionMode ? { diagnosticsReportPath: stableReportPath } : {})
                    });
                    issues.push(...generated.issues);
                    if (!generated.generated) {
                        recordValidationIssue(issues, "DATA_OUTPUT_NOT_GENERATED", {
                            message:
                                "No fresh output was produced for this channel; an older file was not used.",
                            workbookPath: expectedWorkbookPath,
                            outputPath,
                            business: scope.business,
                            brand: scope.brand,
                            product: scope.product,
                            channel,
                            dataMode
                        });
                        continue;
                    }

                    generatedFiles.push({
                        business: scope.business,
                        brand: scope.brand,
                        product: scope.product,
                        channel,
                        dataMode,
                        path: path.relative(projectRoot, outputPath).split(path.sep).join("/"),
                        sharedPath: path
                            .relative(projectRoot, sharedOutputPath)
                            .split(path.sep)
                            .join("/")
                    });
                    if (expectedWorkbookPath) {
                        generatedWorkbookOutputs.push({
                            workbookPath: path
                                .relative(projectRoot, expectedWorkbookPath)
                                .split(path.sep)
                                .join("/"),
                            outputPath: path
                                .relative(projectRoot, outputPath)
                                .split(path.sep)
                                .join("/")
                        });
                    }

                    const valid = validateExistingFile({
                        outputPath,
                        schema,
                        channels,
                        context: {
                            business: scope.business,
                            brand: scope.brand,
                            product: scope.product
                        },
                        channel,
                        dataMode,
                        issues
                    });
                    if (valid && !hasChannelErrors(issues, scope, channel, dataMode)) {
                        preparedFiles.add(outputPath);
                    }
                }
            }
        }
    }

    if (generationRequested && discoveredWorkbookCount === 0 && !executionMode) {
        recordValidationIssue(issues, "DATA_NO_WORKBOOKS_DISCOVERED", {
            message: "No input workbooks were discovered for the selected hierarchy."
        });
    }

    const counts = summarizeDiagnostics(issues);
    const failedChannels = collectFailedChannels(selectedChannels, preparedFiles, issues);
    const preparedDataFiles: PreparedDataFile[] = [];
    for (const selected of selectedChannels.values()) {
        for (const filePath of selected.outputPaths) {
            if (!preparedFiles.has(filePath)) continue;
            preparedDataFiles.push(
                Object.freeze({
                    business: selected.business,
                    brand: selected.brand,
                    product: selected.product,
                    channel: selected.channel,
                    dataMode: selected.dataMode,
                    path: filePath
                })
            );
        }
    }
    const status: DataDiagnosticsStatus =
        counts.errorCount > 0 || (executionMode && failedChannels.length > 0)
            ? "failed"
            : counts.warningCount > 0
              ? "completed_with_warnings"
              : "completed";
    const report: Omit<DataDiagnosticsReport, "version" | "createdAt"> = {
        operation: "preparation",
        status,
        selection: { ...selection, dataMode: requestedDataMode },
        summary: {
            workbooksExpected: expectedWorkbookCount,
            workbooksFound: discoveredWorkbookCount,
            jsonFilesGenerated: generatedFiles.length,
            filesPrepared: preparedFiles.size,
            ...counts
        },
        generatedFiles,
        workbookPaths: [...allWorkbookPaths],
        workbookOutputs: generatedWorkbookOutputs,
        preparedFiles: [...preparedFiles].map((file) =>
            path.relative(projectRoot, file).split(path.sep).join("/")
        ),
        diagnostics: groupDiagnostics(issues),
        policy
    };
    const diagnosticsPath = writeDataDiagnostics(
        projectRoot,
        report,
        executionMode ? { outputPath: stableReportPath } : {}
    );
    process.env.FRAMEWORK_DATA_PREPARATION_REPORT = diagnosticsPath;
    process.stdout.write(
        formatDataDiagnostics(
            { version: 1, createdAt: new Date().toISOString(), ...report },
            projectRoot,
            diagnosticsPath
        )
    );

    const errors = issues.filter(({ severity }) => severity === "error");
    const fatalErrors = executionMode ? errors.filter((issue) => !issue.channel) : errors;
    if (fatalErrors.length > 0) {
        throw new FrameworkError({
            category: "initialization",
            code: "DATA_PREPARATION_FAILED",
            message: `Required data preparation failed. Diagnostics: ${path.relative(projectRoot, diagnosticsPath)}`,
            details: { diagnosticsPath }
        });
    }

    return {
        reportPath: diagnosticsPath,
        failed: selectedChannels.size > 0 && failedChannels.length === selectedChannels.size,
        failedChannels,
        preparedDataFiles: Object.freeze(preparedDataFiles)
    };
}
