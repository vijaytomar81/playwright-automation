import type { DataContext, GeneratedTestCase } from "../types/generated-data.types";
import { browserConfig } from "@config/execution/browser.config";
import { DATA_MODES, dataConfig } from "@config/execution/data.config";
import { selectSchemaForMode } from "../schemas/schema-composition";
import type {
    DataMode,
    FieldMapping,
    ProductSchema,
    RepeatedGroup
} from "../types/dataLayer.types";
import type { DataValidationIssue, DataValidationReport } from "./validation.types";
import { createValidationReport } from "./validation.types";
import { recordValidationIssue } from "./validation-rules";
import type { ValidationRuleId } from "./validation-rules";
import {
    validateJsonExecutionMetadata,
    validateRepeatedSectionCount
} from "./case-value-validation";
import {
    isRecord,
    matchesType,
    normalizePath,
    validateContext,
    validateTestMetadata
} from "./data-json-validation.helpers";

export interface JsonValidationResult {
    readonly report: DataValidationReport;
    /** Valid cases only; the original JSON object is never mutated. */
    readonly validTestCases: readonly GeneratedTestCase[];
}

/** Validate generated or reused JSON against the same product schema. */
export function validateDataJson(
    input: unknown,
    schema: ProductSchema,
    configuredChannels: readonly string[],
    expectedContext: DataContext,
    dataMode: DataMode = dataConfig.defaultDataMode,
    sourceCellAddresses: ReadonlyMap<string, string> = new Map()
): JsonValidationResult {
    const activeSchema = selectSchemaForMode(schema, dataMode);
    const issues: DataValidationIssue[] = [];
    if (!isRecord(input)) {
        pushDocumentError(issues, "JSON_DOCUMENT_INVALID", "The JSON document must be an object.");
        return result(issues, []);
    }
    if (input.schemaVersion !== 1) {
        pushDocumentError(
            issues,
            "JSON_SCHEMA_VERSION_INVALID",
            "The JSON schemaVersion is not supported."
        );
    }
    validateContext(input.context, expectedContext, issues);
    if (!Array.isArray(input.testCases)) {
        pushDocumentError(
            issues,
            "JSON_TEST_CASES_INVALID",
            "The JSON testCases value must be an array."
        );
        return result(issues, []);
    }
    if (!Number.isInteger(input.totalTestCase) || input.totalTestCase !== input.testCases.length) {
        pushDocumentError(
            issues,
            "JSON_TOTAL_TEST_CASE_INVALID",
            "The JSON totalTestCase value must equal the number of entries in testCases."
        );
    }

    const validChannels = new Set(configuredChannels.map((channel) => channel.toLowerCase()));
    const validBrowsers = new Set(
        Object.keys(browserConfig.browsers).map((browser) => browser.toLowerCase())
    );
    const validCases: GeneratedTestCase[] = [];
    const seenIds = new Set<string>();
    for (const [index, rawCase] of input.testCases.entries()) {
        const caseId =
            isRecord(rawCase) && typeof rawCase.testCaseId === "string"
                ? rawCase.testCaseId
                : `case-at-index-${index}`;
        const issueStart = issues.length;
        if (!isRecord(rawCase)) {
            pushCaseWarning(issues, "JSON_CASE_INVALID", "A test case must be an object.", caseId);
            continue;
        }
        validateTestMetadata(rawCase.testMetaData, caseId, issues);
        validateTestCase(
            rawCase,
            caseId,
            activeSchema,
            dataMode,
            validChannels,
            validBrowsers,
            issues,
            sourceCellAddresses.get(caseId)
        );
        if (seenIds.has(caseId)) {
            pushCaseWarning(
                issues,
                "JSON_CASE_ID_DUPLICATE",
                "JSON testCaseId values must be unique.",
                caseId
            );
        }
        seenIds.add(caseId);
        if (!issues.slice(issueStart).some((issue) => issue.excludesCase)) {
            validCases.push(rawCase as unknown as GeneratedTestCase);
        }
    }

    const emptyPayloadIssues = issues.filter((issue) => issue.code === "DATA_TOOL_PAYLOAD_EMPTY");
    if (
        dataMode === DATA_MODES.toolBasedData &&
        input.testCases.length > 0 &&
        emptyPayloadIssues.length === input.testCases.length
    ) {
        const relatedLocations = emptyPayloadIssues.map((issue) => ({
            ...(issue.sheetName ? { sheetName: issue.sheetName } : {}),
            ...(issue.caseId ? { caseId: issue.caseId } : {}),
            ...(issue.cellAddress ? { cellAddress: issue.cellAddress } : {}),
            ...(issue.columnLetter ? { columnLetter: issue.columnLetter } : {})
        }));
        for (let index = issues.length - 1; index >= 0; index -= 1) {
            if (issues[index].code === "DATA_TOOL_PAYLOAD_EMPTY") issues.splice(index, 1);
        }
        const firstCase = input.testCases.find(isRecord);
        const firstTestInfo = firstCase && isRecord(firstCase.testInfo) ? firstCase.testInfo : {};
        recordValidationIssue(issues, "DATA_TOOL_NO_PAYLOAD_CASES", {
            message:
                "No case in this tool-based channel has a non-empty PCW Tool payload; no JSON file was created.",
            ...(typeof firstTestInfo.channel === "string"
                ? { channel: firstTestInfo.channel }
                : {}),
            caseCount: input.testCases.length,
            schemaPath: "pcwMessage.payload",
            relatedLocations,
            excludesCase: true
        });
    }

    return result(issues, validCases);
}

function validateTestCase(
    testCase: Record<string, unknown>,
    caseId: string,
    schema: ProductSchema,
    dataMode: DataMode,
    validChannels: ReadonlySet<string>,
    validBrowsers: ReadonlySet<string>,
    issues: DataValidationIssue[],
    payloadCellAddress?: string
): void {
    const info = testCase.testInfo;
    if (!isRecord(info)) {
        pushCaseWarning(
            issues,
            "JSON_TEST_INFO_INVALID",
            "Each case needs a testInfo object.",
            caseId
        );
        return;
    }
    const metadata = validateJsonExecutionMetadata(info.executionFlag, info.executionCount, {
        caseId
    });
    issues.push(...metadata.issues);
    const channel = typeof info.channel === "string" ? info.channel : "";
    if (!channel || !validChannels.has(channel.toLowerCase())) {
        pushCaseWarning(
            issues,
            "JSON_CASE_CHANNEL_INVALID",
            "The case channel is not configured for this hierarchy.",
            caseId
        );
    }
    if (
        typeof info.browser === "string" &&
        info.browser.trim() !== "" &&
        !validBrowsers.has(info.browser.trim().toLowerCase())
    ) {
        pushCaseWarning(
            issues,
            "JSON_CASE_BROWSER_INVALID",
            "The case browser is not configured for framework execution.",
            caseId
        );
    }
    if (typeof testCase.testCaseId !== "string" || !testCase.testCaseId.startsWith(`${channel}_`)) {
        pushCaseWarning(
            issues,
            "JSON_CASE_ID_CHANNEL_PREFIX_INVALID",
            "The Case ID must begin with its channel and an underscore.",
            caseId
        );
    }

    validateMappingObject(
        info,
        schema.groups.testInfo as FieldMapping,
        "testInfo",
        schema,
        caseId,
        issues,
        true
    );
    if (!isRecord(testCase.data)) {
        pushCaseWarning(
            issues,
            "JSON_CASE_DATA_INVALID",
            "Each case needs a product data object.",
            caseId
        );
        return;
    }
    const data = testCase.data;
    if (dataMode === DATA_MODES.toolBasedData) {
        validateToolPayload(data, caseId, issues, testCase.testMetaData, payloadCellAddress);
    }
    for (const [name, mapping] of Object.entries(schema.groups)) {
        if (name === "testInfo") continue;
        if (typeof mapping === "string") {
            if (typeof data[name] !== "string") {
                pushCaseWarning(
                    issues,
                    "JSON_SCHEMA_FIELD_TYPE_INVALID",
                    `Field 'data.${name}' must be a string.`,
                    caseId
                );
            }
        } else {
            validateMappingObject(
                data[name],
                mapping,
                `data.${name}`,
                schema,
                caseId,
                issues,
                false
            );
        }
    }
    for (const [name, group] of Object.entries(schema.repeatedGroups ?? {})) {
        const records = data[name];
        const count = findGroupControlValue(data, schema.groups, group.countField);
        const flag = group.controlFlagField
            ? findGroupControlValue(data, schema.groups, group.controlFlagField)
            : undefined;
        validateRepeatedArray(records, name, group, count, flag, caseId, issues);
    }
}

function validateToolPayload(
    data: Record<string, unknown>,
    caseId: string,
    issues: DataValidationIssue[],
    metadata: unknown,
    payloadCellAddress?: string
): void {
    const message = data.pcwMessage;
    const payload = isRecord(message) ? message.payload : undefined;
    if (typeof payload === "string" && payload.trim() !== "") return;
    recordValidationIssue(issues, "DATA_TOOL_PAYLOAD_EMPTY", {
        message: "PCW Tool payload is missing for this tool-based case.",
        caseId,
        ...(isRecord(metadata) && typeof metadata.worksheetName === "string"
            ? { sheetName: metadata.worksheetName }
            : {}),
        ...(payloadCellAddress ? { cellAddress: payloadCellAddress } : {}),
        ...(isRecord(metadata) && typeof metadata.columnLetter === "string"
            ? { columnLetter: metadata.columnLetter }
            : {}),
        ...(isRecord(metadata) && typeof metadata.workbookPath === "string"
            ? { workbookPath: metadata.workbookPath }
            : {}),
        schemaPath: "pcwMessage.payload",
        excludesCase: true
    });
}

function validateRepeatedArray(
    records: unknown,
    name: string,
    group: RepeatedGroup,
    countValue: unknown,
    controlFlagValue: unknown,
    caseId: string,
    issues: DataValidationIssue[]
): void {
    if (!Array.isArray(records)) {
        pushCaseWarning(
            issues,
            "JSON_REPEAT_ARRAY_INVALID",
            `The '${name}' collection must be an array.`,
            caseId
        );
        return;
    }
    const countResult = validateRepeatedSectionCount(countValue, controlFlagValue, group, {
        caseId,
        schemaPath: group.countField
    });
    issues.push(...countResult.issues);
    if (countResult.value !== undefined && records.length !== countResult.value) {
        pushCaseWarning(
            issues,
            "JSON_REPEAT_COUNT_MISMATCH",
            `The '${name}' array length must match its count field.`,
            caseId
        );
    }
    if (records.length > group.templateCount) {
        pushCaseWarning(
            issues,
            "JSON_REPEAT_MAX_EXCEEDED",
            `The '${name}' array exceeds its schema maximum.`,
            caseId
        );
    }
    for (const record of records) {
        if (!isRecord(record)) {
            pushCaseWarning(
                issues,
                "JSON_REPEAT_ITEM_INVALID",
                `Each '${name}' entry must be an object.`,
                caseId
            );
            continue;
        }
        validateMappingObject(record, group.fields, name, undefined, caseId, issues, false);
        for (const [childName, childGroup] of Object.entries(group.repeatedGroups ?? {})) {
            const childCount = findMappingValue(record, group.fields, childGroup.countField);
            const childFlag = childGroup.controlFlagField
                ? findMappingValue(record, group.fields, childGroup.controlFlagField)
                : undefined;
            validateRepeatedArray(
                record[childName],
                `${name}.${childName}`,
                childGroup,
                childCount,
                childFlag,
                caseId,
                issues
            );
        }
    }
}

function validateMappingObject(
    actual: unknown,
    mapping: FieldMapping,
    outputPath: string,
    schema: ProductSchema | undefined,
    caseId: string,
    issues: DataValidationIssue[],
    isTestInfo: boolean
): void {
    if (!isRecord(actual)) {
        pushCaseWarning(
            issues,
            "JSON_SCHEMA_OBJECT_INVALID",
            `Expected an object at '${outputPath}'.`,
            caseId
        );
        return;
    }
    for (const [key, schemaValue] of Object.entries(mapping)) {
        const path = `${outputPath}.${key}`;
        const value = actual[key];
        if (typeof schemaValue === "string") {
            const typePath = isTestInfo ? path.slice("testInfo.".length) : path;
            const expectedType =
                schema?.fieldTypes?.[`testInfo.${typePath}`] ??
                schema?.fieldTypes?.[path] ??
                "string";
            if (!matchesType(value, expectedType)) {
                pushCaseWarning(
                    issues,
                    "JSON_SCHEMA_FIELD_TYPE_INVALID",
                    `Field '${path}' has the wrong value type.`,
                    caseId
                );
            }
        } else {
            validateMappingObject(value, schemaValue, path, schema, caseId, issues, isTestInfo);
        }
    }
}

function findGroupControlValue(
    data: Record<string, unknown>,
    groups: FieldMapping,
    sourcePath: string
): unknown {
    for (const [name, mapping] of Object.entries(groups)) {
        if (name === "testInfo") continue;
        if (typeof mapping === "string") {
            if (normalizePath(mapping) === normalizePath(sourcePath)) {
                return data[name];
            }
            continue;
        }
        const found = findMappingOutputValue(data[name], mapping, sourcePath);
        if (found.found) return found.value;
    }
    return undefined;
}

function findMappingValue(
    actual: Record<string, unknown>,
    mapping: FieldMapping,
    sourcePath: string
): unknown {
    return findMappingOutputValue(actual, mapping, sourcePath).value;
}

function findMappingOutputValue(
    actual: unknown,
    mapping: FieldMapping,
    sourcePath: string
): { readonly found: boolean; readonly value?: unknown } {
    if (!isRecord(actual)) return { found: false };
    for (const [key, schemaValue] of Object.entries(mapping)) {
        if (typeof schemaValue === "string") {
            if (normalizePath(schemaValue) === normalizePath(sourcePath))
                return { found: true, value: actual[key] };
        } else {
            const found = findMappingOutputValue(actual[key], schemaValue, sourcePath);
            if (found.found) return found;
        }
    }
    return { found: false };
}

function result(
    issues: DataValidationIssue[],
    validCases: readonly GeneratedTestCase[]
): JsonValidationResult {
    const validIds = validCases.map((testCase) => testCase.testCaseId);
    const allIds = issues
        .filter((issue) => issue.excludesCase)
        .flatMap((issue) => [
            ...(issue.caseId ? [issue.caseId] : []),
            ...(issue.relatedLocations?.flatMap(({ caseId }) => (caseId ? [caseId] : [])) ?? [])
        ]);
    return Object.freeze({
        report: createValidationReport(issues, validIds, [...new Set(allIds)]),
        validTestCases: Object.freeze([...validCases])
    });
}

function pushDocumentError(
    issues: DataValidationIssue[],
    ruleId: ValidationRuleId,
    message: string
): void {
    recordValidationIssue(issues, ruleId, { message });
}

function pushCaseWarning(
    issues: DataValidationIssue[],
    ruleId: ValidationRuleId,
    message: string,
    caseId: string
): void {
    recordValidationIssue(issues, ruleId, { message, caseId, excludesCase: true });
}
