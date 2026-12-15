import ExcelJS from "exceljs";

import { browserConfig } from "@config/execution/browser.config";
import { dataConfig } from "@config/execution/data.config";

import { selectSchemaForMode } from "../schemas/schema-composition";
import type {
    DataContext,
    GeneratedDataFile,
    GeneratedTestCase
} from "../types/generated-data.types";
import type {
    DataMode,
    FieldMapping,
    ProductSchema,
    RepeatedGroup
} from "../types/dataLayer.types";
import type { DataValidationIssue, DataValidationReport } from "../validation/validation.types";
import { createValidationReport } from "../validation/validation.types";
import {
    validateExcelExecutionMetadata,
    validateRepeatedSectionCount
} from "../validation/case-value-validation";
import { validateDataJson } from "../validation/data-json-validation";
import {
    indexChannelSheets,
    workbookDescriptorKey
} from "../validation/workbook-schema-validation";
import { schemaPathLabels } from "../utils/schema-labels";
import { recordValidationIssue } from "../validation/validation-rules";

export interface WorkbookDataGenerationOptions {
    readonly workbook: ExcelJS.Workbook;
    /** Portable path relative to the project root when available. */
    readonly workbookPath: string;
    readonly schema: ProductSchema;
    readonly context: DataContext;
    readonly configuredChannels: readonly string[];
    readonly dataMode?: DataMode;
    readonly channel?: string;
}

export interface WorkbookDataGenerationResult {
    readonly files: Readonly<Record<string, GeneratedDataFile>>;
    readonly report: DataValidationReport;
}

interface CaseBuildContext {
    readonly sheet: ExcelJS.Worksheet;
    readonly workbookPath: string;
    readonly channel: string;
    readonly caseId: string;
    readonly column: number;
    readonly schema: ProductSchema;
    readonly configuredChannels: ReadonlyMap<string, string>;
    readonly descriptorRows: ReadonlyMap<string, number>;
    readonly issues: DataValidationIssue[];
}

/** Convert channel worksheets to in-memory per-channel JSON candidates. */
export function generateDataJsonFromWorkbook(
    options: WorkbookDataGenerationOptions
): WorkbookDataGenerationResult {
    const issues: DataValidationIssue[] = [];
    const dataMode = options.dataMode ?? dataConfig.defaultDataMode;
    const schema = selectSchemaForMode(options.schema, dataMode);
    const channelsByName = canonicalChannelMap(options.configuredChannels);
    const selectedChannel = options.channel
        ? channelsByName.get(options.channel.trim().toLowerCase())
        : undefined;
    if (options.channel && !selectedChannel) {
        recordValidationIssue(issues, "DATA_CHANNEL_NOT_CONFIGURED", {
            message: "The requested channel is not configured for this hierarchy."
        });
    }

    const sheetIndexes = indexChannelSheets(
        options.workbook,
        options.schema,
        channelsByName,
        issues,
        dataMode
    );
    if (sheetIndexes.length === 0) {
        recordValidationIssue(issues, "DATA_WORKBOOK_NO_CONFIGURED_CHANNELS", {
            message:
                "The workbook has no worksheet matching any configured channel for this hierarchy.",
            expectedChannels: options.configuredChannels
        });
        return Object.freeze({
            files: Object.freeze({}),
            report: createValidationReport(issues)
        });
    }
    if (issues.some((issue) => issue.severity === "error" && issue.caseId === undefined)) {
        return Object.freeze({
            files: Object.freeze({}),
            report: createValidationReport(issues)
        });
    }
    if (!options.channel) {
        for (const channel of options.configuredChannels) {
            if (!sheetIndexes.some((item) => item.channel === channel)) {
                recordValidationIssue(issues, "DATA_CHANNEL_SHEET_MISSING", {
                    message: `No worksheet was found for configured channel '${channel}'.`,
                    sheetName: channel
                });
            }
        }
    }

    const files: Record<string, GeneratedDataFile> = {};
    const testsByChannel = new Map<string, GeneratedTestCase[]>();
    const sourceCellAddresses = new Map<string, string>();
    const excludedCaseIds: string[] = [];
    const finalIds = new Map<string, number>();

    for (const indexed of sheetIndexes) {
        for (const caseColumn of indexed.cases) {
            const caseContext: CaseBuildContext = {
                sheet: indexed.sheet,
                workbookPath: options.workbookPath,
                channel: indexed.channel,
                caseId: caseColumn.id,
                column: caseColumn.column,
                schema,
                configuredChannels: channelsByName,
                descriptorRows: indexed.descriptorRows,
                issues
            };
            const effectiveChannel = resolveCaseChannel(
                caseContext,
                caseContext.configuredChannels,
                selectedChannel
            );
            if (!effectiveChannel) {
                excludedCaseIds.push(caseColumn.id);
                continue;
            }
            if (selectedChannel && effectiveChannel !== selectedChannel) continue;

            const generated = buildCase(caseContext, effectiveChannel);
            if (!generated) {
                excludedCaseIds.push(caseColumn.id);
                continue;
            }
            const baseId = `${generated.testInfo.channel}_${caseColumn.id}`;
            const occurrence = (finalIds.get(baseId) ?? 0) + 1;
            finalIds.set(baseId, occurrence);
            const outputId =
                occurrence === 1 ? baseId : `${baseId}_${String(occurrence - 1).padStart(2, "0")}`;
            if (occurrence > 1) {
                recordValidationIssue(issues, "DATA_CASE_ID_DUPLICATE_SUFFIXED", {
                    message: `A duplicate case ID was made unique as '${outputId}'.`,
                    sheetName: indexed.sheet.name,
                    caseId: caseColumn.id,
                    cellAddress: `${indexed.sheet.getColumn(caseColumn.column).letter}1`,
                    excludesCase: false
                });
            }

            const testCase = Object.freeze({ ...generated, testCaseId: outputId });
            const payloadCellAddress = findToolPayloadCellAddress(caseContext);
            if (payloadCellAddress) sourceCellAddresses.set(outputId, payloadCellAddress);
            const list = testsByChannel.get(generated.testInfo.channel) ?? [];
            list.push(testCase);
            testsByChannel.set(generated.testInfo.channel, list);
        }
    }

    const outputChannels = selectedChannel ? [selectedChannel] : options.configuredChannels;
    for (const channel of outputChannels) {
        if (testsByChannel.has(channel)) continue;
        const hasChannelSheet = sheetIndexes.some((item) => item.channel === channel);
        if (!selectedChannel && !hasChannelSheet) continue;
        recordValidationIssue(
            issues,
            "DATA_CHANNEL_NO_VALID_CASES",
            {
                message: `No valid cases are available for channel '${channel}'.`,
                sheetName: hasChannelSheet ? channel : undefined
            },
            {
                channelWasRequested: selectedChannel !== undefined
            }
        );
    }

    for (const [channel, testCases] of testsByChannel) {
        if (selectedChannel && channel !== selectedChannel) continue;
        const candidate = deepFreeze({
            schemaVersion: 1 as const,
            context: options.context,
            totalTestCase: testCases.length,
            testCases
        });
        const validation = validateDataJson(
            candidate,
            schema,
            options.configuredChannels,
            options.context,
            dataMode,
            sourceCellAddresses
        );
        issues.push(...validation.report.issues);
        excludedCaseIds.push(...validation.report.excludedCaseIds);
        if (!validation.report.hasBlockingErrors) {
            files[channel] = deepFreeze({
                ...candidate,
                totalTestCase: validation.validTestCases.length,
                testCases: validation.validTestCases
            });
        }
    }

    const validCaseIds = Object.values(files).flatMap((file) =>
        file.testCases.map((testCase) => testCase.testCaseId)
    );
    return Object.freeze({
        files: Object.freeze(files),
        report: createValidationReport(issues, validCaseIds, excludedCaseIds)
    });
}

function resolveCaseChannel(
    context: CaseBuildContext,
    configuredChannels: ReadonlyMap<string, string>,
    selectedChannel?: string
): string | undefined {
    const infoMapping = context.schema.groups.testInfo;
    if (!infoMapping || typeof infoMapping === "string") return undefined;
    const rawChannel = readMappedValue(context, getLeafPath(infoMapping, "channel"));
    const channel = rawChannel.trim() || context.channel;
    const canonicalChannel = configuredChannels.get(channel.toLowerCase());
    if (!canonicalChannel) {
        if (selectedChannel && context.channel !== selectedChannel) return undefined;
        const issue = recordValidationIssue(
            context.issues,
            "DATA_CASE_CHANNEL_INVALID",
            {
                message:
                    "The case Channel is not configured for the resolved hierarchy and was excluded.",
                sheetName: context.sheet.name,
                caseId: context.caseId,
                schemaPath: getLeafPath(infoMapping, "channel"),
                excludesCase: true
            },
            {
                selectedChannelSheet:
                    selectedChannel !== undefined && context.channel === selectedChannel
            }
        );
        return issue ? undefined : context.channel;
    }
    return canonicalChannel;
}

function buildCase(context: CaseBuildContext, channel: string): GeneratedTestCase | undefined {
    if (
        context.issues.some(
            (issue) =>
                issue.sheetName === context.sheet.name &&
                issue.caseId === context.caseId &&
                issue.excludesCase
        )
    ) {
        return undefined;
    }
    const infoMapping = context.schema.groups.testInfo;
    if (!infoMapping || typeof infoMapping === "string") return undefined;

    const rawBrowser = readMappedValue(context, getLeafPath(infoMapping, "browser"));
    const configuredBrowsers = Object.keys(browserConfig.browsers);
    const browser = configuredBrowsers.find(
        (configuredBrowser) => configuredBrowser.toLowerCase() === rawBrowser.trim().toLowerCase()
    );
    if (rawBrowser.trim() && !browser) {
        const rowNumber = findRow(context, getLeafPath(infoMapping, "browser"));
        const issue = recordValidationIssue(context.issues, "DATA_CASE_BROWSER_INVALID", {
            message: `The case Browser must be one of the configured values: ${Object.keys(browserConfig.browsers).join(", ")}.`,
            sheetName: context.sheet.name,
            caseId: context.caseId,
            rowNumber,
            cellAddress: rowNumber
                ? `${context.sheet.getColumn(context.column).letter}${rowNumber}`
                : undefined,
            schemaPath: getLeafPath(infoMapping, "browser"),
            excludesCase: true
        });
        if (issue) return undefined;
    }

    const execution = validateExcelExecutionMetadata(
        readMappedValue(context, getLeafPath(infoMapping, "executionFlag")),
        readMappedValue(context, getLeafPath(infoMapping, "executionCount")),
        { sheetName: context.sheet.name, caseId: context.caseId }
    );
    context.issues.push(...execution.issues);
    if (!execution.value) return undefined;

    const testInfo = buildMappingObject(infoMapping, (key, path) => {
        if (key === "channel") return channel;
        if (key === "browser") return browser ?? "";
        if (key === "executionFlag") return execution.value?.executionFlag ?? true;
        if (key === "executionCount") return execution.value?.executionCount ?? 1;
        return readMappedValue(context, path);
    });
    const data: Record<string, unknown> = {};
    for (const [key, mapping] of Object.entries(context.schema.groups)) {
        if (key === "testInfo") continue;
        data[key] =
            typeof mapping === "string"
                ? readMappedValue(context, mapping)
                : buildMappingObject(mapping, (_field, path) => readMappedValue(context, path));
    }
    for (const [name, group] of Object.entries(context.schema.repeatedGroups ?? {})) {
        const repeated = buildRepeatedGroup(context, name, group, "");
        if (!repeated) return undefined;
        data[name] = repeated;
    }
    return Object.freeze({
        testCaseId: context.caseId,
        testMetaData: Object.freeze({
            workbookPath: context.workbookPath,
            worksheetName: context.sheet.name,
            columnLetter: excelColumnLetter(context.column),
            CaseId: context.caseId
        }),
        testInfo: testInfo as GeneratedTestCase["testInfo"],
        data: deepFreeze(data)
    });
}

function buildRepeatedGroup(
    context: CaseBuildContext,
    name: string,
    group: RepeatedGroup,
    parentSourceBase: string
): readonly unknown[] | undefined {
    const sourceCountPath = parentSourceBase
        ? `${parentSourceBase}.${group.countField}`
        : group.countField;
    const controlPath = group.controlFlagField
        ? parentSourceBase
            ? `${parentSourceBase}.${group.controlFlagField}`
            : group.controlFlagField
        : undefined;
    const count = validateRepeatedSectionCount(
        readMappedValue(context, sourceCountPath),
        controlPath ? readMappedValue(context, controlPath) : undefined,
        group,
        {
            sheetName: context.sheet.name,
            caseId: context.caseId,
            rowNumber: findRow(context, sourceCountPath),
            schemaPath: sourceCountPath
        }
    );
    context.issues.push(...count.issues);
    if (count.value === undefined) return undefined;

    const records: unknown[] = [];
    for (let index = 1; index <= count.value; index += 1) {
        const sourceBase = appendIndexedSection(parentSourceBase, group.section, index);
        const record = buildMappingObject(group.fields, (_field, path) =>
            readMappedValue(context, `${sourceBase}.${path}`)
        ) as Record<string, unknown>;
        for (const [childName, childGroup] of Object.entries(group.repeatedGroups ?? {})) {
            const childRecords = buildRepeatedGroup(context, childName, childGroup, sourceBase);
            if (!childRecords) return undefined;
            record[childName] = childRecords;
        }
        records.push(deepFreeze(record));
    }
    return Object.freeze(records);
}

function buildMappingObject(
    mapping: FieldMapping,
    valueFor: (key: string, sourcePath: string) => unknown
): Readonly<Record<string, unknown>> {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(mapping)) {
        result[key] =
            typeof value === "string" ? valueFor(key, value) : buildMappingObject(value, valueFor);
    }
    return Object.freeze(result);
}

function readMappedValue(context: CaseBuildContext, sourcePath: string): string {
    const rowNumber = findRow(context, sourcePath);
    return rowNumber === undefined ? "" : context.sheet.getCell(rowNumber, context.column).text;
}

function findRow(context: CaseBuildContext, sourcePath: string): number | undefined {
    const labels = schemaPathLabels(sourcePath);
    return context.descriptorRows.get(workbookDescriptorKey(labels.businessArea, labels.field));
}

function findToolPayloadCellAddress(context: CaseBuildContext): string | undefined {
    const mapping = context.schema.groups.pcwMessage;
    if (typeof mapping !== "object" || mapping === null) return undefined;

    const sourcePath = getLeafPath(mapping, "payload");
    const rowNumber = findRow(context, sourcePath);
    if (rowNumber === undefined) return undefined;

    return `${context.sheet.getColumn(context.column).letter}${rowNumber}`;
}

function appendIndexedSection(parent: string, section: string, index: number): string {
    const segments = section.split(".");
    segments[segments.length - 1] = `${segments[segments.length - 1]}${index}`;
    return [parent, ...segments].filter(Boolean).join(".");
}

function getLeafPath(mapping: FieldMapping, leaf: string): string {
    const path = mapping[leaf];
    if (typeof path !== "string") throw new Error(`Product schema is missing testInfo.${leaf}.`);
    return path;
}

function canonicalChannelMap(channels: readonly string[]): ReadonlyMap<string, string> {
    return new Map(channels.map((channel) => [channel.trim().toLowerCase(), channel]));
}

function deepFreeze<T>(value: T): T {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
        Object.freeze(value);
        for (const nested of Object.values(value as Record<string, unknown>)) deepFreeze(nested);
    }
    return value;
}

function excelColumnLetter(columnNumber: number): string {
    let remaining = columnNumber;
    let columnLetter = "";
    while (remaining > 0) {
        const remainder = (remaining - 1) % 26;
        columnLetter = String.fromCharCode(65 + remainder) + columnLetter;
        remaining = Math.floor((remaining - 1) / 26);
    }
    return columnLetter;
}
