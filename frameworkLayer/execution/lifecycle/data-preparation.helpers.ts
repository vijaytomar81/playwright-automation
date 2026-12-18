import { constants, copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

import { dataConfig } from "@config/execution/data.config";
import { productSchemas } from "@data/schemas/product-schemas";
import type { DataMode } from "@data/types/dataLayer.types";
import type { DataContext } from "@data/types/generated-data.types";
import { recordValidationIssue, requireValidationRuleId } from "@data/validation/validation-rules";
import type { ValidationIssueDetails } from "@data/validation/validation-rules";
import type { DataValidationIssue } from "@data/validation/validation.types";
import { executeDataValidation } from "@data/validation/validation-executor";

import { FrameworkError } from "../errors/framework-error";
import type { FailedPreparationChannel } from "./preparation-state";

export interface RootPair {
    readonly inputRoot: string;
    readonly outputRoot: string;
    readonly sharedOutputRoot: string;
    readonly index: number;
}

export function hasChannelErrors(
    issues: readonly DataValidationIssue[],
    scope: Readonly<{ business: string; brand: string; product: string }>,
    channel: string,
    dataMode: DataMode
): boolean {
    return issues.some(
        (issue) =>
            issue.severity === "error" &&
            issue.channel?.toLowerCase() === channel.toLowerCase() &&
            issue.dataMode === dataMode &&
            issue.business === scope.business &&
            issue.brand === scope.brand &&
            issue.product === scope.product
    );
}

export function collectFailedChannels(
    selectedChannels: ReadonlyMap<
        string,
        {
            readonly business: string;
            readonly brand: string;
            readonly product: string;
            readonly channel: string;
            readonly dataMode: DataMode;
            readonly outputPaths: ReadonlySet<string>;
        }
    >,
    preparedFiles: ReadonlySet<string>,
    issues: readonly DataValidationIssue[]
): readonly FailedPreparationChannel[] {
    const failures: FailedPreparationChannel[] = [];
    for (const selected of selectedChannels.values()) {
        const relatedIssues = issues.filter(
            (issue) =>
                issue.business === selected.business &&
                issue.brand === selected.brand &&
                issue.product === selected.product &&
                issue.channel?.toLowerCase() === selected.channel.toLowerCase() &&
                issue.dataMode === selected.dataMode
        );
        const hasErrors = relatedIssues.some(({ severity }) => severity === "error");
        const hasPreparedFile = [...selected.outputPaths].some((file) => preparedFiles.has(file));
        if (hasPreparedFile && !hasErrors) continue;
        failures.push({
            business: selected.business,
            brand: selected.brand,
            product: selected.product,
            channel: selected.channel,
            dataMode: selected.dataMode,
            reason:
                relatedIssues
                    .map(({ message }) => message)
                    .filter(Boolean)
                    .join(" ") ||
                `No usable data file was prepared for channel '${selected.channel}'.`
        });
    }
    return Object.freeze(failures);
}

export function resolveRootPairs(
    projectRoot: string,
    generatedDataRoot?: string
): readonly RootPair[] {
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
    return dataInputRoots.map((inputRoot, index) => {
        const sharedOutputRoot = path.resolve(projectRoot, dataOutputRoots[index]);
        return {
            inputRoot: path.resolve(projectRoot, inputRoot),
            outputRoot: generatedDataRoot
                ? path.resolve(generatedDataRoot, String(index), dataOutputRoots[index])
                : sharedOutputRoot,
            sharedOutputRoot,
            index
        };
    });
}

export function resolveOutputPath(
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

export function copySharedDataForRun(source: string, destination: string): boolean {
    const stats = lstatSync(source);
    if (stats.isSymbolicLink() || !stats.isFile()) return false;
    mkdirSync(path.dirname(destination), { recursive: true });
    copyFileSync(source, destination, constants.COPYFILE_EXCL);
    return true;
}

export function validateExistingFile(options: {
    readonly outputPath: string;
    readonly schema: (typeof productSchemas)[string];
    readonly channels: readonly string[];
    readonly context: DataContext;
    readonly channel: string;
    readonly dataMode: DataMode;
    readonly issues: DataValidationIssue[];
}): boolean {
    if (!existsSync(options.outputPath)) {
        recordValidationIssue(options.issues, "DATA_JSON_MISSING", {
            message: "A required generated data JSON file is missing.",
            outputPath: options.outputPath,
            ...options.context,
            channel: options.channel,
            dataMode: options.dataMode
        });
        return false;
    }
    let parsed: unknown;
    try {
        parsed = JSON.parse(readFileSync(options.outputPath, "utf8")) as unknown;
    } catch {
        recordValidationIssue(options.issues, "JSON_FILE_UNREADABLE", {
            message: "The existing data JSON is unreadable or malformed.",
            outputPath: options.outputPath,
            ...options.context,
            channel: options.channel,
            dataMode: options.dataMode
        });
        return false;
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
            channel: options.channel,
            dataMode: options.dataMode
        });
    }
    const hasValidCases = Object.keys(result.validCasesByChannel).length > 0;
    if (!hasValidCases) {
        recordValidationIssue(options.issues, "DATA_JSON_HAS_NO_VALID_CASES", {
            message: "The data JSON contains no eligible test cases.",
            outputPath: options.outputPath,
            ...options.context,
            channel: options.channel,
            dataMode: options.dataMode
        });
    }
    return hasValidCases && !result.report.issues.some(({ severity }) => severity === "error");
}

export function runGenerator(options: {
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
        `rootPair=${options.rootPair.index}`,
        ...(options.rootPair.outputRoot === options.rootPair.sharedOutputRoot
            ? []
            : [`output=${options.rootPair.outputRoot}`])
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
                recordValidationIssue(issues, ruleId, {
                    ...details,
                    business:
                        typeof details.business === "string"
                            ? details.business
                            : options.scope.business,
                    brand: typeof details.brand === "string" ? details.brand : options.scope.brand,
                    product:
                        typeof details.product === "string"
                            ? details.product
                            : options.scope.product,
                    channel:
                        typeof details.channel === "string" ? details.channel : options.channel,
                    dataMode:
                        typeof details.dataMode === "string" ? details.dataMode : options.dataMode
                });
            }
        } catch (error) {
            recordValidationIssue(issues, "DATA_GENERATION_PROCESS_FAILED", {
                message: `The generation diagnostics report could not be read: ${error instanceof Error ? error.message : String(error)}`,
                ...options.scope,
                channel: options.channel,
                dataMode: options.dataMode
            });
        }
    }
    if (result.error) {
        recordValidationIssue(issues, "DATA_GENERATION_PROCESS_FAILED", {
            message: result.error.message,
            ...options.scope,
            channel: options.channel,
            dataMode: options.dataMode
        });
    }
    if (result.status !== 0 && issues.length === 0) {
        recordValidationIssue(issues, "DATA_GENERATION_PROCESS_FAILED", {
            message:
                reportFailureReason ??
                (output.trim() || "The generation process exited unsuccessfully."),
            ...options.scope,
            channel: options.channel,
            dataMode: options.dataMode
        });
    }
    return { generated, issues };
}
