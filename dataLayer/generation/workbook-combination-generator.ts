import ExcelJS from "exceljs";
import { access, mkdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { dataConfig } from "@config/execution/data.config";
import { productSchemas } from "@data/schemas/product-schemas";
import type {
    DataContext,
    GeneratedDataFile,
    GeneratedTestCase
} from "@data/types/generated-data.types";
import type { DataMode } from "@data/types/dataLayer.types";
import type { DataWorkbookTarget } from "@data/types/data-discovery.types";
import { resolveDataWorksheetName } from "@data/utils/data-workbook-discovery";
import { executeDataValidation } from "@data/validation/validation-executor";
import { createValidationIssue } from "@data/validation/validation-rules";
import type { DataValidationIssue } from "@data/validation/validation.types";

type DataScope = ReturnType<
    typeof import("@data/utils/hierarchy-channels").resolveDataHierarchyScopes
>[number];

interface ScopeWorkbook {
    readonly scope: DataScope;
    readonly product: string;
    readonly workbookPath: string;
    readonly rootPair: { readonly outputRoot: string };
    readonly target: DataWorkbookTarget;
}

interface GenerationOptions extends Readonly<Record<string, string | undefined>> {
    readonly channel?: string;
    readonly dataMode: DataMode;
    readonly output?: string;
}

export async function generateCombination(
    items: readonly ScopeWorkbook[],
    options: GenerationOptions,
    diagnostics: DataValidationIssue[],
    generatedFiles: Array<Readonly<Record<string, string>>>,
    workbookOutputs: Array<{ workbookPath: string; outputPath: string }> = []
): Promise<boolean> {
    const { scope, product, rootPair } = items[0];
    const context: DataContext = { business: scope.business, brand: scope.brand, product };
    const selectedChannel =
        options.channel && scope.selectedChannels.length === 1
            ? scope.selectedChannels[0]
            : undefined;
    const issues: DataValidationIssue[] = [];
    const mappedChannels = new Set<string>();
    const casesByChannel = new Map<string, GeneratedTestCase[]>();
    let blockingErrors = false;

    for (const item of items) {
        const workbook = new ExcelJS.Workbook();
        try {
            await workbook.xlsx.readFile(item.workbookPath);
        } catch (error) {
            const issue = createValidationIssue("DATA_WORKBOOK_READ_FAILED", {
                message: `The discovered workbook could not be read: ${errorMessage(error)}`,
                workbookPath: projectRelativeWorkbookPath(item.workbookPath),
                business: scope.business,
                brand: scope.brand,
                product,
                dataMode: options.dataMode
            });
            if (issue) issues.push(issue);
            blockingErrors = true;
            continue;
        }

        const mapped = mapConfiguredWorksheets(workbook, item);
        mapped.forEach((channel) => mappedChannels.add(channel));
        if (mapped.length === 0) {
            const issue = createValidationIssue("DATA_WORKBOOK_NO_CONFIGURED_CHANNELS", {
                message: "No configured channel worksheet was found in the workbook.",
                expectedChannels: [...item.target.channels],
                ...workbookContext(item, options.dataMode)
            });
            if (issue) issues.push(issue);
            continue;
        }
        addMissingChannelIssues(
            new Set(item.target.channels),
            new Set(mapped),
            issues,
            item,
            options.dataMode
        );

        const result = executeDataValidation({
            source: "workbook",
            workbook,
            workbookPath: projectRelativeWorkbookPath(item.workbookPath),
            schema: productSchemas[product],
            context,
            configuredChannels: scope.channels,
            dataMode: options.dataMode,
            ...(selectedChannel ? { channel: selectedChannel } : {})
        });
        for (const issue of result.report.issues) {
            if (issue.code === "DATA_CHANNEL_SHEET_MISSING") continue;
            if (selectedChannel && issue.code === "DATA_CHANNEL_NO_VALID_CASES") continue;
            issues.push(Object.freeze({ ...issue, ...workbookContext(item, options.dataMode) }));
        }
        blockingErrors ||= result.report.issues.some(
            ({ severity, code }) => severity === "error" && code !== "DATA_TOOL_NO_PAYLOAD_CASES"
        );
        for (const [channel, dataFile] of Object.entries(result.generatedFiles)) {
            if (dataFile.testCases.length === 0) continue;
            const cases = casesByChannel.get(channel) ?? [];
            cases.push(...dataFile.testCases);
            casesByChannel.set(channel, cases);
        }
    }

    if (mappedChannels.size === 0) {
        blockingErrors = true;
    }

    if (
        mappedChannels.size > 0 &&
        !issues.some((issue) => issue.severity === "error" && issue.channel === selectedChannel)
    ) {
        addNoValidChannelIssue(selectedChannel, casesByChannel, issues, scope, product);
    }
    const generatedByChannel = validateGeneratedFiles(
        casesByChannel,
        selectedChannel,
        context,
        scope,
        product,
        options.dataMode,
        issues
    );
    diagnostics.push(
        ...issues.map((issue) => {
            if (issue.workbookPath) return issue;
            const source =
                items.find(
                    ({ target }) => issue.channel && target.channels.includes(issue.channel)
                ) ?? items[0];
            return Object.freeze({ ...issue, ...workbookContext(source, options.dataMode) });
        })
    );
    if (blockingErrors) return true;

    await writeGeneratedFiles(generatedByChannel, {
        options,
        rootPair,
        scope,
        product,
        dataMode: options.dataMode,
        generatedFiles,
        workbookOutputs
    });
    return false;
}

function addMissingChannelIssues(
    sourceChannels: ReadonlySet<string>,
    mappedChannels: ReadonlySet<string>,
    issues: DataValidationIssue[],
    item: ScopeWorkbook,
    dataMode: DataMode
): void {
    for (const channel of sourceChannels) {
        if (mappedChannels.has(channel)) continue;
        const expectedSheet = resolveDataWorksheetName(item.target.rule, item.scope, channel);
        const issue = createValidationIssue("DATA_CHANNEL_SHEET_MISSING", {
            message: `No configured data worksheet was found for channel '${channel}'.`,
            sheetName: expectedSheet,
            ...workbookContext(item, dataMode),
            channel
        });
        if (issue) issues.push(issue);
    }
}

function workbookContext(item: ScopeWorkbook, dataMode: DataMode) {
    return {
        workbookPath: projectRelativeWorkbookPath(item.workbookPath),
        business: item.scope.business,
        brand: item.scope.brand,
        product: item.product,
        dataMode
    };
}

function addNoValidChannelIssue(
    selectedChannel: string | undefined,
    casesByChannel: ReadonlyMap<string, readonly GeneratedTestCase[]>,
    issues: DataValidationIssue[],
    scope: DataScope,
    product: string
): void {
    if (!selectedChannel || casesByChannel.has(selectedChannel)) return;
    const issue = createValidationIssue("DATA_CHANNEL_NO_VALID_CASES", {
        message: `No valid cases are available for channel '${selectedChannel}'.`,
        business: scope.business,
        brand: scope.brand,
        product,
        channel: selectedChannel
    });
    if (issue) issues.push(issue);
}

function validateGeneratedFiles(
    casesByChannel: ReadonlyMap<string, readonly GeneratedTestCase[]>,
    selectedChannel: string | undefined,
    context: DataContext,
    scope: DataScope,
    product: string,
    dataMode: DataMode,
    issues: DataValidationIssue[]
): Map<string, GeneratedDataFile> {
    const generated = new Map<string, GeneratedDataFile>();
    for (const [channel, cases] of casesByChannel) {
        if (selectedChannel && channel.toLowerCase() !== selectedChannel.toLowerCase()) continue;
        const uniqueCases = ensureUniqueCaseIds(cases, issues, scope, channel);
        const candidate: GeneratedDataFile = {
            schemaVersion: 1,
            context,
            totalTestCase: uniqueCases.length,
            testCases: uniqueCases
        };
        const validation = executeDataValidation({
            source: "json",
            document: candidate,
            schema: productSchemas[product],
            context,
            configuredChannels: scope.channels,
            dataMode,
            channel
        });
        issues.push(
            ...validation.report.issues.map((issue) => {
                const sourceCase = uniqueCases.find(
                    (testCase) =>
                        issue.caseId === testCase.testCaseId ||
                        issue.caseId === testCase.testMetaData.CaseId
                );
                const workbookPath = (sourceCase ?? uniqueCases[0])?.testMetaData.workbookPath;
                return Object.freeze({
                    ...issue,
                    business: scope.business,
                    brand: scope.brand,
                    product,
                    channel,
                    dataMode,
                    ...(workbookPath ? { workbookPath } : {})
                });
            })
        );
        if (validation.report.hasBlockingErrors) continue;
        const validCases = validation.validCasesByChannel[channel] ?? [];
        if (validCases.length === 0) continue;
        generated.set(channel, {
            ...candidate,
            totalTestCase: validCases.length,
            testCases: validCases
        });
    }
    return generated;
}

async function writeGeneratedFiles(
    generated: ReadonlyMap<string, GeneratedDataFile>,
    options: {
        readonly options: GenerationOptions;
        readonly rootPair: { readonly outputRoot: string };
        readonly scope: DataScope;
        readonly product: string;
        readonly dataMode: DataMode;
        readonly generatedFiles: Array<Readonly<Record<string, string>>>;
        readonly workbookOutputs: Array<{ workbookPath: string; outputPath: string }>;
    }
): Promise<void> {
    const { scope, product, rootPair, dataMode } = options;
    for (const [channel, dataFile] of generated) {
        const fileName = renderFileName(dataConfig.dataWorkbookDiscovery.outputDataFileName, {
            business: scope.business,
            brand: scope.brand,
            product,
            channel
        });
        const outputRoot = path.resolve(options.options.output ?? rootPair.outputRoot);
        const outputDirectory = path.join(
            outputRoot,
            dataMode,
            scope.business,
            scope.brand,
            product
        );
        const outputPath = path.join(outputDirectory, fileName);
        await mkdir(outputDirectory, { recursive: true });
        await archiveExistingOutput(outputPath);
        await writeFile(outputPath, `${JSON.stringify(dataFile, null, 2)}\n`, "utf8");
        const relativeOutput = path.relative(process.cwd(), outputPath).split(path.sep).join("/");
        for (const workbookPath of new Set(
            dataFile.testCases.map((testCase) => testCase.testMetaData.workbookPath)
        )) {
            options.workbookOutputs.push({ workbookPath, outputPath: relativeOutput });
        }
        options.generatedFiles.push({
            business: scope.business,
            brand: scope.brand,
            product,
            channel,
            dataMode,
            caseCount: String(dataFile.totalTestCase),
            path: relativeOutput
        });
    }
}

function mapConfiguredWorksheets(workbook: ExcelJS.Workbook, item: ScopeWorkbook): string[] {
    const mapped: string[] = [];
    for (const channel of item.target.channels) {
        const expectedName = resolveDataWorksheetName(item.target.rule, item.scope, channel);
        const worksheet = workbook.worksheets.find(
            ({ name }) => name.toLowerCase() === expectedName.toLowerCase()
        );
        if (!worksheet) continue;
        if (worksheet.name.toLowerCase() !== channel.toLowerCase()) worksheet.name = channel;
        mapped.push(channel);
    }
    return mapped;
}

function ensureUniqueCaseIds(
    cases: readonly GeneratedTestCase[],
    issues: DataValidationIssue[],
    scope: DataScope,
    channel: string
): GeneratedTestCase[] {
    const used = new Set<string>();
    const result: GeneratedTestCase[] = [];
    for (const testCase of cases) {
        if (!used.has(testCase.testCaseId)) {
            used.add(testCase.testCaseId);
            result.push(testCase);
            continue;
        }
        const baseId = `${channel}_${testCase.testMetaData.CaseId}`;
        let suffix = 1;
        let uniqueId = `${baseId}_${String(suffix).padStart(2, "0")}`;
        while (used.has(uniqueId)) {
            suffix += 1;
            uniqueId = `${baseId}_${String(suffix).padStart(2, "0")}`;
        }
        const issue = createValidationIssue("DATA_CASE_ID_DUPLICATE_SUFFIXED", {
            message: `A duplicate case ID was made unique as '${uniqueId}'.`,
            sheetName: testCase.testMetaData.worksheetName,
            caseId: testCase.testMetaData.CaseId,
            business: scope.business,
            brand: scope.brand,
            product: scope.product,
            channel,
            excludesCase: false
        });
        if (issue) issues.push(issue);
        used.add(uniqueId);
        result.push(Object.freeze({ ...testCase, testCaseId: uniqueId }));
    }
    return result;
}

function renderFileName(template: string, values: Readonly<Record<string, string>>): string {
    return template.replace(/\{([^}]+)\}/g, (_match, key: string) => {
        const value = values[key];
        if (!value) throw new Error(`Unknown data file name token '${key}'.`);
        return value;
    });
}

function projectRelativeWorkbookPath(workbookPath: string): string {
    return path.relative(process.cwd(), path.resolve(workbookPath)).split(path.sep).join("/");
}

async function archiveExistingOutput(outputPath: string): Promise<void> {
    if (!(await fileExists(outputPath))) return;
    const archiveDirectory = path.join(path.dirname(outputPath), "archive");
    await mkdir(archiveDirectory, { recursive: true });
    const extension = path.extname(outputPath);
    const baseName = path.basename(outputPath, extension);
    const timestamp = formatLocalTimestamp(new Date());
    let archivePath = path.join(archiveDirectory, `${baseName}_${timestamp}${extension}`);
    let suffix = 1;
    while (await fileExists(archivePath)) {
        archivePath = path.join(
            archiveDirectory,
            `${baseName}_${timestamp}_${String(suffix).padStart(2, "0")}${extension}`
        );
        suffix += 1;
    }
    await rename(outputPath, archivePath);
}

function formatLocalTimestamp(date: Date): string {
    const pad = (value: number, length = 2): string => String(value).padStart(length, "0");
    return `${pad(date.getFullYear(), 4)}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}_${pad(date.getMilliseconds(), 3)}`;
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
