import { access } from "node:fs/promises";
import path from "node:path";

import { hierarchyConfig } from "@config/execution/hierarchy.config";
import { dataConfig, DATA_MODE_VALUES } from "@config/execution/data.config";
import { reportingConfig } from "@config/execution/reporting.config";
import { formatConsoleDiagnostic } from "@framework/execution/errors/console-diagnostics";
import { productSchemas } from "@data/schemas/product-schemas";
import type { DataMode } from "@data/types/dataLayer.types";
import { generateCombination } from "@data/generation/workbook-combination-generator";
import type { DataValidationIssue } from "@data/validation/validation.types";
import { createValidationIssue } from "@data/validation/validation-rules";
import type { ValidationIssueDetails } from "@data/validation/validation-rules";
import type { ValidationRuleId } from "@data/validation/validation-rules";
import { resolveDataHierarchyScopes } from "@data/utils/hierarchy-channels";
import { resolveChannelModes } from "@data/utils/data-mode-resolver";
import {
    resolveDataWorkbookRule,
    resolveDataWorkbookTargets,
    validateDataWorksheetNameCollisions
} from "@data/utils/data-workbook-discovery";
import type { DataWorkbookTarget } from "@data/types/data-discovery.types";
import {
    formatDataDiagnostics,
    groupDiagnostics,
    persistDataDiagnostics,
    summarizeDiagnostics
} from "@data/utils/data-diagnostics-output";
import type {
    DataDiagnosticsReport,
    DataDiagnosticsStatus
} from "@data/utils/data-diagnostics-output";

const diagnostics: DataValidationIssue[] = [];
const generatedFiles: Array<Readonly<Record<string, string>>> = [];
const workbookDiscovery: Array<Readonly<Record<string, string | number>>> = [];
const workbookOutputs: Array<{ workbookPath: string; outputPath: string }> = [];
const discoveredWorkbookPaths = new Set<string>();

interface GenerateArguments extends Readonly<Record<string, string | undefined>> {
    readonly workbook?: string;
    readonly output?: string;
    readonly rootpair?: string;
    readonly datamode?: string;
}

interface RootPair {
    readonly inputRoot: string;
    readonly outputRoot: string;
    readonly index: number;
}

interface ScopeWorkbook {
    readonly scope: ReturnType<typeof resolveDataHierarchyScopes>[number];
    readonly product: string;
    readonly workbookPath: string;
    readonly rootPair: RootPair;
    readonly target: DataWorkbookTarget;
}

interface ModeScope {
    readonly scope: ReturnType<typeof resolveDataHierarchyScopes>[number];
    readonly dataMode: DataMode;
}

const helpArguments = new Set(["help", "--help", "-h"]);

function printUsage(): void {
    process.stdout.write(
        [
            "Usage: npm run data:generate -- business=<Business> [brand=<Brand>] [product=<Product>] [channel=<Channel>] [dataMode=<formBasedData|toolBasedData>] [workbook=<xlsx>] [output=<directory>] [rootPair=<index>]",
            "",
            "Required:",
            "  business=<Business>    Mandatory hierarchy level. Omitted lower levels expand to all configured values.",
            "",
            "Options:",
            "  brand=<Brand>          Optional brand filter.",
            "  product=<Product>      Optional product filter.",
            "  channel=<Channel>      Optional channel filter.",
            `  dataMode=<${DATA_MODE_VALUES.join("|")}>  Data representation to generate; omitted uses ${dataConfig.defaultDataMode}.`,
            "  workbook=<xlsx>        Optional workbook override for a single compatible selection.",
            "  output=<directory>    Optional output directory override.",
            "  rootPair=<index>       Optional zero-based input/output root pair selection.",
            "  help, --help, -h       Show this help and exit without generating data.",
            "",
            "Examples:",
            "  npm run data:generate -- help",
            "  npm run data:generate -- business=Allianz",
            "  npm run data:generate -- business=Allianz brand=AZO dataMode=toolBasedData"
        ].join("\n") + "\n"
    );
}

function parseArguments(): GenerateArguments {
    const values: Record<string, string> = {};
    const hierarchyParameters = new Set(
        hierarchyConfig.levels.map(({ name }) => name.toLowerCase())
    );
    for (const argument of process.argv.slice(2)) {
        const separator = argument.indexOf("=");
        if (separator <= 0) {
            throw new Error("Use key=value arguments; see the data:generate usage message.");
        }
        const key = argument.slice(0, separator).trim().toLowerCase();
        const value = argument.slice(separator + 1).trim();
        if (
            !hierarchyParameters.has(key) &&
            !["workbook", "output", "rootpair", "datamode"].includes(key)
        ) {
            throw new Error(`Unsupported data generation argument: ${key}`);
        }
        if (!value) throw new Error(`The '${key}' argument cannot be empty.`);
        if (values[key] !== undefined)
            throw new Error(`Duplicate data generation argument: ${key}`);
        values[key] = value;
    }
    if (values.rootpair !== undefined && !/^\d+$/.test(values.rootpair)) {
        throw new Error("The 'rootPair' argument must be a non-negative list position.");
    }
    return values as unknown as GenerateArguments;
}

function canonicalName(value: string, values: readonly string[], label: string): string {
    const canonical = values.find((candidate) => candidate.toLowerCase() === value.toLowerCase());
    if (!canonical) throw new Error(`Unknown ${label} value '${value}'.`);
    return canonical;
}

function resolveDataMode(value: string | undefined): DataMode {
    if (!value) return dataConfig.defaultDataMode;
    const mode = DATA_MODE_VALUES.find(
        (candidate) => candidate.toLowerCase() === value.toLowerCase()
    );
    if (!mode) throw new Error(`dataMode must be one of: ${DATA_MODE_VALUES.join(", ")}.`);
    return mode;
}

function resolveModeScopes(
    scopes: ReturnType<typeof resolveDataHierarchyScopes>,
    requestedMode: DataMode
): readonly ModeScope[] {
    return Object.freeze(
        scopes.flatMap((scope) => {
            const channelModes = resolveChannelModes(scope, requestedMode);
            return (Object.keys(channelModes) as DataMode[])
                .filter((mode) => channelModes[mode].length > 0)
                .map((dataMode) => {
                    const channels = channelModes[dataMode];
                    return Object.freeze({
                        dataMode,
                        scope: Object.freeze({
                            ...scope,
                            channels,
                            selectedChannels: channels
                        })
                    });
                });
        })
    );
}

function getRootPairs(): readonly RootPair[] {
    const { dataInputRoots, dataOutputRoots } = dataConfig;
    if (
        dataInputRoots.length === 0 ||
        dataOutputRoots.length === 0 ||
        dataInputRoots.length !== dataOutputRoots.length ||
        [...dataInputRoots, ...dataOutputRoots].some((root) => !root.trim())
    ) {
        throw new Error(
            "Data input and output roots must be non-empty lists with matching lengths; roots are paired by list position."
        );
    }
    return Object.freeze(
        dataInputRoots.map((inputRoot, index) =>
            Object.freeze({ inputRoot, outputRoot: dataOutputRoots[index], index })
        )
    );
}

async function main(): Promise<void> {
    const showHelp = process.argv
        .slice(2)
        .some((argument) => helpArguments.has(argument.trim().toLowerCase()));
    if (showHelp) {
        printUsage();
        return;
    }

    let args: GenerateArguments = {};
    let selection: Record<string, string | undefined> = {};
    let failureReason: string | undefined;
    let expectedWorkbookCount = 0;
    let foundWorkbookCount = 0;
    let blockingErrors = false;
    try {
        args = parseArguments();
        const requestedMode = resolveDataMode(args.datamode);
        selection = {
            dataMode: requestedMode,
            ...Object.fromEntries(
                hierarchyConfig.levels.map(({ name }) => [name, args[name.toLowerCase()]])
            )
        };
        const scopes = resolveDataHierarchyScopes(selection);
        const modeScopes = resolveModeScopes(scopes, requestedMode);
        if (args.workbook && new Set(modeScopes.map(({ dataMode }) => dataMode)).size > 1) {
            throw new Error(
                "A workbook override cannot be used when the selection resolves to both data modes. Omit workbook= to use configured workbook roots."
            );
        }
        const products = new Set(
            scopes.map(({ product }) =>
                canonicalName(product, Object.keys(productSchemas), "product")
            )
        );
        if (args.workbook && products.size > 1) {
            throw new Error(
                "A workbook override can only be used when the hierarchy selection resolves to one product. Omit workbook= to use configured workbook names."
            );
        }
        if (
            args.workbook &&
            !args.channel &&
            scopes.some((scope) =>
                scope.channels.some(
                    (channel) => resolveDataWorkbookRule(scope, channel).workbookScope === "channel"
                )
            )
        ) {
            throw new Error(
                "A workbook override for channel-scoped discovery requires channel=<Channel>."
            );
        }

        const configuredRootPairs = getRootPairs();
        const rootPairs =
            args.rootpair === undefined
                ? configuredRootPairs
                : configuredRootPairs.filter(({ index }) => index === Number(args.rootpair));
        if (rootPairs.length === 0) {
            throw new Error(
                `No configured input/output root pair exists at position ${args.rootpair}.`
            );
        }
        if (args.output && rootPairs.length > 1) {
            throw new Error(
                "An output= override is supported only when one input/output root pair is configured."
            );
        }

        for (const rootPair of rootPairs) {
            const modes = [...new Set(modeScopes.map(({ dataMode }) => dataMode))];
            for (const dataMode of modes) {
                const modeInputRoot = path.resolve(rootPair.inputRoot, dataMode);
                const modeOutputRoot = path.resolve(rootPair.outputRoot, dataMode);
                const modeScopesForRun = modeScopes.filter((item) => item.dataMode === dataMode);
                const businessScopes = resolveDataHierarchyScopes({
                    business: scopes[0].business
                }).flatMap((scope) => {
                    const channels = resolveChannelModes(scope, requestedMode)[dataMode];
                    return channels.length > 0
                        ? [Object.freeze({ ...scope, channels, selectedChannels: channels })]
                        : [];
                });
                validateDataWorksheetNameCollisions(modeInputRoot, businessScopes);

                const expectedWorkbookPaths = new Set<string>();
                const foundWorkbookPaths = new Set<string>();
                const missingWorkbookPaths = new Set<string>();
                for (const { scope } of modeScopesForRun) {
                    const product = canonicalName(
                        scope.product,
                        Object.keys(productSchemas),
                        "product"
                    );
                    let targets = resolveDataWorkbookTargets(modeInputRoot, scope);
                    if (
                        args.workbook &&
                        targets.some(({ rule }) => rule.workbookScope === "channel")
                    ) {
                        targets = resolveDataWorkbookTargets(
                            modeInputRoot,
                            scope,
                            scope.selectedChannels
                        );
                    }
                    const available: ScopeWorkbook[] = [];
                    for (const target of targets) {
                        const workbookPath = args.workbook
                            ? path.resolve(args.workbook)
                            : target.workbookPath;
                        expectedWorkbookPaths.add(path.resolve(workbookPath));
                        if (await fileExists(workbookPath)) {
                            discoveredWorkbookPaths.add(path.resolve(workbookPath));
                            foundWorkbookPaths.add(path.resolve(workbookPath));
                            available.push({ scope, product, workbookPath, rootPair, target });
                        } else if (!missingWorkbookPaths.has(path.resolve(workbookPath))) {
                            missingWorkbookPaths.add(path.resolve(workbookPath));
                            addIssue("DATA_WORKBOOK_MISSING", {
                                message:
                                    "No input workbook was found for this hierarchy combination; its outputs were left untouched.",
                                workbookPath: path
                                    .relative(process.cwd(), workbookPath)
                                    .split(path.sep)
                                    .join("/"),
                                business: scope.business,
                                brand: scope.brand,
                                product,
                                channel:
                                    target.channels.length === 1 ? target.channels[0] : undefined,
                                dataMode
                            });
                        }
                    }

                    if (available.length > 0) {
                        const combinationFailed = await generateCombination(
                            available,
                            { ...args, dataMode },
                            diagnostics,
                            generatedFiles,
                            workbookOutputs
                        );
                        blockingErrors ||= combinationFailed;
                    }
                }

                expectedWorkbookCount += expectedWorkbookPaths.size;
                foundWorkbookCount += foundWorkbookPaths.size;
                workbookDiscovery.push({
                    dataMode,
                    inputRoot: modeInputRoot,
                    outputRoot: args.output ? path.resolve(args.output, dataMode) : modeOutputRoot,
                    expected: expectedWorkbookPaths.size,
                    found: foundWorkbookPaths.size
                });
            }
        }

        if (discoveredWorkbookPaths.size === 0) {
            addIssue("DATA_NO_WORKBOOKS_DISCOVERED", {
                message: "No input workbooks were discovered for the selected hierarchy."
            });
            blockingErrors = true;
        }
        if (blockingErrors) {
            failureReason =
                generatedFiles.length > 0
                    ? "Some hierarchy combinations failed workbook or JSON validation; successful combinations were generated and failed combinations were left untouched."
                    : "No valid JSON files were generated; outputs for failed combinations were left untouched.";
        }
    } catch (error) {
        failureReason = errorMessage(error);
        addIssue("DATA_GENERATION_PROCESS_FAILED", { message: failureReason });
    }

    const counts = summarizeDiagnostics(diagnostics);
    const status: DataDiagnosticsStatus =
        failureReason || counts.errorCount > 0
            ? "failed"
            : counts.warningCount > 0
              ? "completed_with_warnings"
              : "completed";
    const report: Omit<DataDiagnosticsReport, "version" | "createdAt"> = {
        operation: "generation",
        status,
        selection,
        summary: {
            workbooksExpected: expectedWorkbookCount,
            workbooksFound: foundWorkbookCount,
            jsonFilesGenerated: generatedFiles.length,
            ...counts
        },
        generatedFiles,
        workbookPaths: [...discoveredWorkbookPaths].map((file) =>
            path.relative(process.cwd(), file).split(path.sep).join("/")
        ),
        workbookOutputs,
        workbookDiscovery,
        diagnostics: groupDiagnostics(diagnostics),
        ...(failureReason ? { failureReason } : {})
    };
    const reportPath = persistDataDiagnostics(process.cwd(), report, {
        outputPath:
            process.env.FRAMEWORK_DATA_GENERATION_REPORT_PATH ??
            reportingConfig.destinations.dataGenerationLogs.path
    });
    process.stdout.write(
        formatDataDiagnostics(
            { version: 1, createdAt: new Date().toISOString(), ...report },
            process.cwd(),
            reportPath
        )
    );
    if (status === "failed") process.exitCode = 1;
}

function addIssue(code: ValidationRuleId, details: ValidationIssueDetails): void {
    const issue = createValidationIssue(code, details);
    if (issue) diagnostics.push(issue);
}

async function fileExists(filePath: string): Promise<boolean> {
    try {
        await access(filePath);
        return true;
    } catch {
        return false;
    }
}

function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

main().catch((error: unknown) => {
    process.stderr.write(
        `${formatConsoleDiagnostic(`Data generation could not write its diagnostics report: ${errorMessage(error)}`, "error", { stream: process.stderr })}\n`
    );
    process.exitCode = 1;
});
