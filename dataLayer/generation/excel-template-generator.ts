import ExcelJS from "exceljs";
import { access, mkdir } from "node:fs/promises";
import path from "node:path";

import { hierarchyConfig } from "@config/execution/hierarchy.config";
import { DATA_MODES, dataConfig } from "@config/execution/data.config";

import { productSchemas } from "../schemas/product-schemas";
import type { DataMode } from "../types/dataLayer.types";
import { normalizeFieldPath } from "../utils/field-path-normalizer";
import { resolveChannelModes } from "../utils/data-mode-resolver";
import { resolveDataHierarchyScopes } from "../utils/hierarchy-channels";
import { createTemplateFieldRows } from "../utils/template-field-rows";
import type { TemplateFieldRow } from "../utils/template-field-rows";

const COLORS = Object.freeze({
    primary: "233B50",
    section: "EAF1F5",
    input: "FFF2CC",
    white: "FFFFFF",
    border: "B8C6CF"
});

export interface ExcelTemplateOptions {
    readonly product: string;
    readonly dataMode?: DataMode;
    readonly outputPath?: string;
    readonly channels?: readonly string[];
    readonly caseColumns?: number;
}

/** Build a clean, business-facing workbook directly from a product schema. */
export function buildExcelTemplate(options: ExcelTemplateOptions): ExcelJS.Workbook {
    const product = getCanonicalProductName(options.product);
    const dataMode = options.dataMode ?? dataConfig.defaultDataMode;
    const channels = options.channels ?? getConfiguredProductChannels(product, dataMode);
    const caseColumns = options.caseColumns ?? 3;
    validateGenerationOptions(product, dataMode, channels, caseColumns);

    const rows = createTemplateFieldRows(productSchemas[product], dataMode);
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Allianz Automation";

    addStartHereSheet(workbook, product, dataMode);
    addFieldGuideSheet(workbook, product, rows);
    channels.forEach((channel) =>
        addChannelSheet(workbook, product, channel, rows, caseColumns, dataMode)
    );

    return workbook;
}

/** Generate and save an Excel template from the registered product schema. */
export async function generateExcelTemplate(options: ExcelTemplateOptions): Promise<string> {
    const product = getCanonicalProductName(options.product);
    const dataMode = options.dataMode ?? dataConfig.defaultDataMode;
    const outputPath = options.outputPath
        ? path.resolve(options.outputPath)
        : await createTimestampedOutputPath(product, dataMode);
    await mkdir(path.dirname(outputPath), { recursive: true });
    await buildExcelTemplate({ ...options, product }).xlsx.writeFile(outputPath);
    return outputPath;
}

async function createTimestampedOutputPath(product: string, dataMode: DataMode): Promise<string> {
    const outputDirectory = path.resolve("dataLayer", "ExcelTemplate");
    const timestamp = formatLocalTimestamp(new Date());
    const baseName = `${product}_${dataMode}_Template_${timestamp}`;
    let outputPath = path.join(outputDirectory, `${baseName}.xlsx`);
    let suffix = 1;

    while (await fileExists(outputPath)) {
        outputPath = path.join(outputDirectory, `${baseName}_${suffix}.xlsx`);
        suffix += 1;
    }

    return outputPath;
}

function formatLocalTimestamp(date: Date): string {
    const pad = (value: number, length = 2): string => String(value).padStart(length, "0");
    return (
        `${pad(date.getFullYear(), 4)}${pad(date.getMonth() + 1)}${pad(date.getDate())}_` +
        `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}_` +
        pad(date.getMilliseconds(), 3)
    );
}

async function fileExists(filePath: string): Promise<boolean> {
    try {
        await access(filePath);
        return true;
    } catch {
        return false;
    }
}

/** Read configured worksheet channels for every hierarchy branch of a product. */
export function getConfiguredProductChannels(
    product: string,
    dataMode: DataMode = dataConfig.defaultDataMode
): readonly string[] {
    const canonicalProduct = getCanonicalProductName(product);
    const channels = new Set<string>();
    for (const business of Object.keys(hierarchyConfig.tree)) {
        const scopes = resolveDataHierarchyScopes({ business });
        for (const scope of scopes) {
            if (scope.product !== canonicalProduct) continue;
            for (const channel of resolveChannelModes(scope, dataMode)[dataMode]) {
                channels.add(channel);
            }
        }
    }
    if (channels.size === 0) {
        throw new Error(`No configured channel values were found for product '${product}'.`);
    }
    return Object.freeze([...channels]);
}

function getCanonicalProductName(product: string): string {
    const canonicalName = Object.keys(productSchemas).find(
        (name) => name.toLowerCase() === product.trim().toLowerCase()
    );
    if (!canonicalName) throw new Error(`No product schema is registered for '${product}'.`);
    return canonicalName;
}

function validateGenerationOptions(
    product: string,
    dataMode: DataMode,
    channels: readonly string[],
    caseColumns: number
): void {
    if (!Number.isInteger(caseColumns) || caseColumns < 1 || caseColumns > 50) {
        throw new Error("caseColumns must be a whole number between 1 and 50.");
    }
    if (
        channels.length === 0 ||
        channels.some((channel) => !channel.trim() || channel.length > 31)
    ) {
        throw new Error(`Product '${product}' needs valid Excel worksheet channel names.`);
    }
    const allowedChannels = new Set(getConfiguredProductChannels(product, dataMode));
    const unsupported = channels.filter((channel) => !allowedChannels.has(channel));
    if (unsupported.length > 0) {
        throw new Error(
            `Channels ${unsupported.join(", ")} are not configured for '${product}' in data mode '${dataMode}'.`
        );
    }
    if (new Set(channels.map((channel) => channel.toLowerCase())).size !== channels.length) {
        throw new Error("Channel worksheet names must be unique, ignoring case.");
    }
}

function addStartHereSheet(workbook: ExcelJS.Workbook, product: string, dataMode: DataMode): void {
    const sheet = workbook.addWorksheet("Start Here", { views: [{ state: "frozen", ySplit: 5 }] });
    sheet.columns = [{ width: 2.8 }, { width: 26 }, { width: 94 }];
    sheet.getCell("B2").value = `${product} ${dataMode} test data template`;
    sheet.getCell("B3").value = `Start Here · ${dataMode}`;
    sheet.getCell(5, 2).value = "Topic";
    sheet.getCell(5, 3).value = "Guidance";

    const guidance = [
        [
            "Use this workbook",
            "Each channel tab starts with that channel as the default. The case value can override the execution CHANNEL parameter and is validated against the configured hierarchy."
        ],
        [
            "Enter a case",
            "Each case is one column. Use the Business area and Field to complete columns to find the value, then enter it under the Case ID."
        ],
        [
            "Add a case",
            "Copy the last Case ID column to the right, give it a new ID, and enter that case's values."
        ],
        [
            "Field Guide",
            "Use the Field Guide as a reference to the schema paths behind the business-facing field labels."
        ],
        [
            "Blank values",
            "Leave a value blank when it does not apply. Required field rules are checked by the data generator."
        ],
        ...(dataMode === DATA_MODES.toolBasedData
            ? [
                  [
                      "PCW payload",
                      "Enter a non-empty PCW Tool payload for every case. A case with a blank payload is warned about and excluded from generated data."
                  ]
              ]
            : []),
        [
            "Sensitive values",
            "Use synthetic test details. Do not enter real passwords, payment-card details, or bank-account information."
        ],
        [
            "Template source",
            `The product schema defines the ${dataMode} fields and repeatable sections in this workbook.`
        ]
    ];
    guidance.forEach(([topic, text], index) => {
        const row = index + 6;
        sheet.getCell(row, 2).value = topic;
        sheet.getCell(row, 3).value = text;
    });

    styleTitle(sheet, `${product} ${dataMode} test data template`, 3);
    styleHeader(sheet, 5, 2, 3);
    for (let row = 6; row < guidance.length + 6; row += 1) {
        styleBody(sheet, row, 2, 3);
        sheet.getCell(row, 2).font = { name: "Helvetica Neue", size: 10, bold: true };
        sheet.getRow(row).height = 30;
    }
    sheet.views = [{ state: "frozen", ySplit: 5 }];
}

function addFieldGuideSheet(
    workbook: ExcelJS.Workbook,
    product: string,
    rows: readonly TemplateFieldRow[]
): void {
    const sheet = workbook.addWorksheet("Field Guide", {
        views: [{ state: "frozen", ySplit: 5, xSplit: 3 }]
    });
    sheet.columns = [{ width: 2.8 }, { width: 34 }, { width: 31 }, { width: 42 }, { width: 38 }];
    sheet.getCell("B2").value = `${product} field guide`;
    sheet.getCell("B3").value = "Field Guide";
    ["Business area", "Field to complete", "Business definition", "JSON schema path"].forEach(
        (heading, index) => {
            sheet.getCell(5, index + 2).value = heading;
        }
    );

    rows.forEach((field, index) => {
        const row = index + 6;
        sheet.getCell(row, 2).value = field.businessArea;
        sheet.getCell(row, 3).value = field.field;
        sheet.getCell(row, 4).value = "";
        sheet.getCell(row, 5).value = field.schemaPath;
        styleBody(sheet, row, 2, 5);
        sheet.getCell(row, 2).fill = solidFill(COLORS.section);
    });

    styleTitle(sheet, `${product} field guide`, 5);
    styleHeader(sheet, 5, 2, 5);
    sheet.autoFilter = { from: { row: 5, column: 2 }, to: { row: rows.length + 5, column: 5 } };
}

function addChannelSheet(
    workbook: ExcelJS.Workbook,
    product: string,
    channel: string,
    rows: readonly TemplateFieldRow[],
    caseColumns: number,
    dataMode: DataMode
): void {
    const sheet = workbook.addWorksheet(channel, {
        views: [{ state: "frozen", ySplit: 1, xSplit: 3 }]
    });
    const prefix = product.slice(0, 3).toUpperCase();
    const caseIds = Array.from(
        { length: caseColumns },
        (_, index) => `${prefix}${String(index + 1).padStart(3, "0")}`
    );
    sheet.columns = [
        { width: 2.8 },
        { width: 34 },
        { width: 31 },
        ...caseIds.map(() => ({ width: 20 }))
    ];
    sheet.getCell(1, 2).value = "Business area";
    sheet.getCell(1, 3).value = "Field to complete";
    caseIds.forEach((caseId, index) => {
        sheet.getCell(1, index + 4).value = caseId;
    });

    rows.forEach((field, index) => {
        const row = index + 2;
        sheet.getCell(row, 2).value = field.businessArea;
        sheet.getCell(row, 3).value = field.field;
        for (let caseIndex = 0; caseIndex < caseColumns; caseIndex += 1) {
            const cell = sheet.getCell(row, caseIndex + 4);
            cell.value =
                normalizeFieldPath(field.schemaPath) === normalizeFieldPath("testInfo.channel")
                    ? channel
                    : "";
            cell.fill = solidFill(COLORS.input);
        }
        const fieldPath = normalizeFieldPath(field.schemaPath);
        if (fieldPath === normalizeFieldPath("testInfo.executionFlag")) {
            for (let caseIndex = 0; caseIndex < caseColumns; caseIndex += 1) {
                sheet.getCell(row, caseIndex + 4).dataValidation = {
                    type: "list",
                    allowBlank: true,
                    formulae: ['"Y,N"'],
                    showErrorMessage: true,
                    errorTitle: "Invalid execution flag",
                    error: "Enter Y or N, or leave this field blank."
                };
            }
        }
        if (fieldPath === normalizeFieldPath("testInfo.executionCount")) {
            for (let caseIndex = 0; caseIndex < caseColumns; caseIndex += 1) {
                sheet.getCell(row, caseIndex + 4).dataValidation = {
                    type: "whole",
                    operator: "greaterThanOrEqual",
                    formulae: [1],
                    allowBlank: true,
                    showErrorMessage: true,
                    errorTitle: "Invalid execution count",
                    error: "Enter a positive whole number, or leave this field blank."
                };
            }
        }
        if (fieldPath === normalizeFieldPath("pcwMessage.format")) {
            for (let caseIndex = 0; caseIndex < caseColumns; caseIndex += 1) {
                sheet.getCell(row, caseIndex + 4).dataValidation = {
                    type: "list",
                    allowBlank: false,
                    formulae: ['"JSON,XML"'],
                    showErrorMessage: true,
                    errorTitle: "Invalid PCW message format",
                    error: "Enter JSON or XML."
                };
            }
        }
        if (fieldPath === normalizeFieldPath("pcwMessage.payload")) {
            sheet.getRow(row).height = 90;
            for (let caseIndex = 0; caseIndex < caseColumns; caseIndex += 1) {
                const cell = sheet.getCell(row, caseIndex + 4);
                cell.numFmt = "@";
                cell.alignment = { vertical: "top", wrapText: true };
            }
        }
        styleBody(sheet, row, 2, caseColumns + 3);
        sheet.getCell(row, 2).fill = solidFill(COLORS.section);
    });

    styleHeader(sheet, 1, 2, caseColumns + 3);
    sheet.autoFilter = {
        from: { row: 1, column: 2 },
        to: { row: rows.length + 1, column: caseColumns + 3 }
    };

    const channelRow =
        rows.findIndex(
            (field) =>
                normalizeFieldPath(field.schemaPath) === normalizeFieldPath("testInfo.channel")
        ) + 2;
    if (channelRow >= 2) {
        for (let column = 4; column < caseColumns + 4; column += 1) {
            sheet.getCell(channelRow, column).dataValidation = {
                type: "list",
                allowBlank: true,
                formulae: [`"${getConfiguredProductChannels(product, dataMode).join(",")}"`],
                showErrorMessage: true,
                errorTitle: "Unsupported channel",
                error: "Choose a channel configured for this product."
            };
        }
    }
}

function styleTitle(sheet: ExcelJS.Worksheet, title: string, lastColumn: number): void {
    sheet.getCell("B2").value = title;
    sheet.getCell("B2").font = { name: "Helvetica Neue", size: 14, bold: true };
    sheet.getCell("B2").alignment = { vertical: "middle" };
    for (let column = 2; column <= lastColumn; column += 1) {
        sheet.getCell(2, column).border = {
            bottom: { style: "thin", color: { argb: COLORS.border } }
        };
    }
    sheet.getCell("B3").font = { name: "Helvetica Neue", size: 9, italic: true };
    sheet.getCell("B3").value = sheet.name;
}

function styleHeader(
    sheet: ExcelJS.Worksheet,
    row: number,
    startColumn: number,
    endColumn: number
): void {
    for (let column = startColumn; column <= endColumn; column += 1) {
        const cell = sheet.getCell(row, column);
        cell.font = { name: "Helvetica Neue", size: 10, bold: true, color: { argb: COLORS.white } };
        cell.fill = solidFill(COLORS.primary);
        cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
        cell.border = { bottom: { style: "thin", color: { argb: COLORS.border } } };
    }
    sheet.getRow(row).height = 24;
}

function styleBody(
    sheet: ExcelJS.Worksheet,
    row: number,
    startColumn: number,
    endColumn: number
): void {
    for (let column = startColumn; column <= endColumn; column += 1) {
        const cell = sheet.getCell(row, column);
        cell.font = { name: "Helvetica Neue", size: 10 };
        cell.alignment = { vertical: "middle", wrapText: true };
        cell.border = { bottom: { style: "hair", color: { argb: COLORS.border } } };
    }
    sheet.getRow(row).height = 20;
}

function solidFill(color: string): ExcelJS.Fill {
    return { type: "pattern", pattern: "solid", fgColor: { argb: color } };
}
