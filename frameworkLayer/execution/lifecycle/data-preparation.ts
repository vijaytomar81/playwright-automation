import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

import { dataConfig } from "@config/execution/data.config";
import { DATA_GENERATION_LOGS_FILE, reportingConfig } from "@config/execution/reporting.config";
import { resolveProjectDestination } from "../artifacts/artifact-paths";
import { productSchemas } from "@data/schemas/product-schemas";
import type { DataMode } from "@data/types/dataLayer.types";
import { resolveChannelModes } from "@data/utils/data-mode-resolver";
import { resolveDataHierarchyScopes } from "@data/utils/hierarchy-channels";
import { resolveDataWorkbookTargets } from "@data/utils/data-workbook-discovery";
import type { DataContext } from "@data/types/generated-data.types";
import { recordValidationIssue } from "@data/validation/validation-rules";
import { requireValidationRuleId } from "@data/validation/validation-rules";
import type { ValidationIssueDetails } from "@data/validation/validation-rules";
import type { DataValidationIssue } from "@data/validation/validation.types";
import { executeDataValidation } from "@data/validation/validation-executor";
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

interface RootPair {
    readonly inputRoot: string;
    readonly outputRoot: string;
    readonly index: number;
}

/** Prepare and validate hierarchy data before Playwright loads test files. */
export function prepareExecutionData(
    projectRoot: string,
    configuration: ConfigurationContext
): string {
    if (configuration.operationScope !== "automation") return "";

    const selection = Object.fromEntries(
        Object.entries(configuration.resolvedParameters.hierarchy.parameters).map(
            ([name, parameter]) => [name, parameter?.value]
        )
    );
    const scopes = resolveDataHierarchyScopes(selection);
    const policy = configuration.resolvedParameters.generateData.value;
    const requestedDataMode = configuration.resolvedParameters.dataMode.value;
    const stableReportPath = resolveProjectDestination(
        projectRoot,
        reportingConfig.destinations.dataGenerationLogs ?? DATA_GENERATION_LOGS_FILE,
        "dataGenerationLogs"
    );
    const executionMode = configuration.resolvedParameters.mode.value === "execution";
    const rootPairs = resolveRootPairs(projectRoot);
    const issues: DataValidationIssue[] = [];
    const preparedFiles: string[] = [];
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
                    const expectedWorkbookPath = resolveDataWorkbookTargets(
                        modeInputRoot,
                        modeScope,
                        [channel]
                    )[0]?.workbookPath;
                    const shouldGenerate =
                        policy === "generate" ||
                        (policy === "reuseOrGenerate" && !existsSync(outputPath));

                    if (!shouldGenerate) {
                        validateExistingFile({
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
                        if (existsSync(outputPath)) preparedFiles.push(outputPath);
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
                        path: path.relative(projectRoot, outputPath).split(path.sep).join("/")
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

                    validateExistingFile({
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
                    if (existsSync(outputPath)) preparedFiles.push(outputPath);
                }
            }
        }
    }

    if (generationRequested && discoveredWorkbookCount === 0) {
        recordValidationIssue(issues, "DATA_NO_WORKBOOKS_DISCOVERED", {
            message: "No input workbooks were discovered for the selected hierarchy."
        });
    }

    const counts = summarizeDiagnostics(issues);
    const status: DataDiagnosticsStatus =
        counts.errorCount > 0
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
            filesPrepared: preparedFiles.length,
            ...counts
        },
        generatedFiles,
        workbookPaths: [...allWorkbookPaths],
        workbookOutputs: generatedWorkbookOutputs,
        preparedFiles: preparedFiles.map((file) =>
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

    if (issues.some(({ severity }) => severity === "error")) {
        throw new FrameworkError({
            category: "initialization",
            code: "DATA_PREPARATION_FAILED",
            message: `Required data preparation failed. Diagnostics: ${path.relative(projectRoot, diagnosticsPath)}`,
            details: { diagnosticsPath }
        });
    }

    return diagnosticsPath;
}

function resolveRootPairs(projectRoot: string): readonly RootPair[] {
    const { dataInputRoots, dataOutputRoots } = dataConfig;
    if (
        dataInputRoots.length === 0 ||
        dataInputRoots.length !== dataOutputRoots.length ||
        [...dataInputRoots, ...dataOutputRoots].some((root) => !root.trim())
    ) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_DATA_ROOT_CONFIGURATION",
            message: "Data input and output roots must be non-empty lists with matching lengths."
        });
    }
    return dataInputRoots.map((inputRoot, index) => ({
        inputRoot: path.resolve(projectRoot, inputRoot),
        outputRoot: path.resolve(projectRoot, dataOutputRoots[index]),
        index
    }));
}

function resolveOutputPath(
    outputRoot: string,
    scope: Readonly<{ business: string; brand: string; product: string }>,
    channel: string
): string {
    return path.join(
        outputRoot,
        scope.business,
        scope.brand,
        scope.product,
        renderFileName(dataConfig.dataWorkbookDiscovery.outputDataFileName, {
            ...scope,
            channel
        })
    );
}

function renderFileName(template: string, values: Readonly<Record<string, string>>): string {
    return template.replace(/\{([^}]+)\}/g, (_match, key: string) => {
        const value = values[key];
        if (!value) throw new Error(`Unknown data file name token '${key}'.`);
        return value;
    });
}

function validateExistingFile(options: {
    readonly outputPath: string;
    readonly schema: (typeof productSchemas)[string];
    readonly channels: readonly string[];
    readonly context: DataContext;
    readonly channel: string;
    readonly dataMode: DataMode;
    readonly issues: DataValidationIssue[];
}): void {
    if (!existsSync(options.outputPath)) {
        recordValidationIssue(options.issues, "DATA_JSON_MISSING", {
            message: "A required generated data JSON file is missing.",
            outputPath: options.outputPath,
            ...options.context,
            channel: options.channel
        });
        return;
    }
    let parsed: unknown;
    try {
        parsed = JSON.parse(readFileSync(options.outputPath, "utf8")) as unknown;
    } catch {
        recordValidationIssue(options.issues, "JSON_FILE_UNREADABLE", {
            message: "The existing data JSON is unreadable or malformed.",
            outputPath: options.outputPath,
            ...options.context,
            channel: options.channel
        });
        return;
    }
    const result = executeDataValidation({
        source: "json",
        document: parsed,
        schema: options.schema,
        configuredChannels: options.channels,
        context: options.context,
        channel: options.channel,
        dataMode: options.dataMode
    });
    for (const issue of result.report.issues) {
        recordValidationIssue(options.issues, requireValidationRuleId(issue.code), {
            message: issue.message,
            ...(issue.caseId ? { caseId: issue.caseId } : {}),
            ...(issue.rowNumber ? { rowNumber: issue.rowNumber } : {}),
            ...(issue.cellAddress ? { cellAddress: issue.cellAddress } : {}),
            ...(issue.schemaPath ? { schemaPath: issue.schemaPath } : {}),
            ...(issue.excludesCase === undefined ? {} : { excludesCase: issue.excludesCase }),
            outputPath: options.outputPath,
            ...options.context,
            channel: options.channel
        });
    }
    if (!result.report.issues.length && Object.keys(result.validCasesByChannel).length === 0) {
        recordValidationIssue(options.issues, "DATA_JSON_HAS_NO_VALID_CASES", {
            message: "The data JSON contains no eligible test cases.",
            outputPath: options.outputPath,
            ...options.context,
            channel: options.channel
        });
    }
}

function runGenerator(options: {
    readonly projectRoot: string;
    readonly scope: Readonly<{ business: string; brand: string; product: string }>;
    readonly channel: string;
    readonly dataMode: DataMode;
    readonly rootPair: RootPair;
    readonly diagnosticsReportPath?: string;
}): { readonly generated: boolean; readonly issues: readonly DataValidationIssue[] } {
    const cliPath = path.join(options.projectRoot, "dataLayer/cli/generate-data-json.ts");
    const argumentsList = [
        "-r",
        "ts-node/register",
        "-r",
        "tsconfig-paths/register",
        cliPath,
        `business=${options.scope.business}`,
        `brand=${options.scope.brand}`,
        `product=${options.scope.product}`,
        `channel=${options.channel}`,
        `dataMode=${options.dataMode}`,
        `rootPair=${options.rootPair.index}`
    ];
    const result = spawnSync(process.execPath, argumentsList, {
        cwd: options.projectRoot,
        ...(options.diagnosticsReportPath
            ? {
                  env: {
                      ...process.env,
                      FRAMEWORK_DATA_GENERATION_REPORT_PATH: options.diagnosticsReportPath
                  }
              }
            : {}),
        encoding: "utf8",
        windowsHide: true
    });
    const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
    const issues: DataValidationIssue[] = [];
    const reportLine = output
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => line.startsWith("Diagnostics report: "));
    const reportPath = options.diagnosticsReportPath
        ? path.resolve(options.projectRoot, options.diagnosticsReportPath)
        : reportLine
          ? path.resolve(
                options.projectRoot,
                reportLine.slice("Diagnostics report: ".length).trim()
            )
          : undefined;
    let generated = false;
    let reportFailureReason: string | undefined;
    if (reportPath) {
        try {
            const report = JSON.parse(readFileSync(reportPath, "utf8")) as {
                readonly diagnostics?: {
                    readonly errors?: readonly (DataValidationIssue & Record<string, unknown>)[];
                    readonly warnings?: readonly (DataValidationIssue & Record<string, unknown>)[];
                };
                readonly generatedFiles?: readonly unknown[];
                readonly failureReason?: string;
            };
            generated = (report.generatedFiles?.length ?? 0) > 0;
            reportFailureReason = report.failureReason;
            for (const candidate of [
                ...(report.diagnostics?.errors ?? []),
                ...(report.diagnostics?.warnings ?? [])
            ]) {
                if (!candidate || typeof candidate.code !== "string") continue;
                const ruleId = requireValidationRuleId(candidate.code);
                const details = Object.fromEntries(
                    Object.entries(candidate).filter(
                        ([key]) => !["code", "category", "severity"].includes(key)
                    )
                ) as ValidationIssueDetails;
                recordValidationIssue(issues, ruleId, details);
            }
        } catch (error) {
            recordValidationIssue(issues, "DATA_GENERATION_PROCESS_FAILED", {
                message: `The generation diagnostics report could not be read: ${error instanceof Error ? error.message : String(error)}`
            });
        }
    }
    if (result.error) {
        recordValidationIssue(issues, "DATA_GENERATION_PROCESS_FAILED", {
            message: result.error.message
        });
    }
    if (result.status !== 0 && issues.length === 0) {
        recordValidationIssue(issues, "DATA_GENERATION_PROCESS_FAILED", {
            message:
                reportFailureReason ??
                (output.trim() || "The generation process exited unsuccessfully.")
        });
    }
    return { generated, issues };
}
