import ExcelJS from "exceljs";

import { dataConfig } from "@config/execution/data.config";
import type { DataMode, ProductSchema } from "../types/dataLayer.types";
import type { DataValidationIssue } from "./validation.types";
import { normalizeFieldPath } from "../utils/field-path-normalizer";
import { createTemplateFieldRows } from "../utils/template-field-rows";
import { recordValidationIssue } from "./validation-rules";

export interface CaseColumn {
    readonly id: string;
    readonly column: number;
}

export interface ChannelSheetIndex {
    readonly sheet: ExcelJS.Worksheet;
    readonly channel: string;
    readonly descriptorRows: ReadonlyMap<string, number>;
    readonly cases: readonly CaseColumn[];
}

const SUPPORT_SHEETS = new Set(["start here", "field guide"]);

/** Validate workbook tabs and descriptor rows against the product schema. */
export function indexChannelSheets(
    workbook: ExcelJS.Workbook,
    schema: ProductSchema,
    channelsByName: ReadonlyMap<string, string>,
    issues: DataValidationIssue[],
    dataMode: DataMode = dataConfig.defaultDataMode
): ChannelSheetIndex[] {
    const expectedRows = createTemplateFieldRows(schema, dataMode);
    const expected = new Map(
        expectedRows.map((row) => [descriptorKey(row.businessArea, row.field), row.schemaPath])
    );
    const indexes: ChannelSheetIndex[] = [];

    for (const sheet of workbook.worksheets) {
        if (SUPPORT_SHEETS.has(sheet.name.toLowerCase())) continue;
        const channel = channelsByName.get(sheet.name.toLowerCase());
        if (!channel) {
            continue;
        }
        const headers = [sheet.getCell(1, 2).text, sheet.getCell(1, 3).text];
        if (
            normalizeFieldPath(headers[0]) !== normalizeFieldPath("Business area") ||
            normalizeFieldPath(headers[1]) !== normalizeFieldPath("Field to complete")
        ) {
            const issue = recordValidationIssue(issues, "DATA_WORKSHEET_DESCRIPTORS_MISSING", {
                message:
                    "The channel worksheet must contain Business area and Field to complete columns.",
                sheetName: sheet.name
            });
            if (issue) continue;
        }

        const descriptorRows = new Map<string, number>();
        const foundDescriptors = new Set<string>();
        const unknownRows: number[] = [];
        for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber += 1) {
            const businessArea = sheet.getCell(rowNumber, 2).text.trim();
            const field = sheet.getCell(rowNumber, 3).text.trim();
            if (!businessArea && !field) continue;
            const key = descriptorKey(businessArea, field);
            if (!expected.has(key)) {
                unknownRows.push(rowNumber);
                continue;
            }
            if (descriptorRows.has(key)) {
                recordValidationIssue(issues, "DATA_WORKSHEET_FIELD_DUPLICATE", {
                    message: "A schema field is listed more than once in the channel worksheet.",
                    sheetName: sheet.name,
                    rowNumber,
                    cellAddress: `B${rowNumber}:C${rowNumber}`,
                    schemaPath: expected.get(key)
                });
                continue;
            }
            descriptorRows.set(key, rowNumber);
            foundDescriptors.add(key);
        }

        for (const [key, schemaPath] of expected) {
            if (foundDescriptors.has(key)) continue;
            recordValidationIssue(issues, "DATA_WORKSHEET_SCHEMA_FIELD_MISSING", {
                message: "A field defined by the product schema is missing from the worksheet.",
                sheetName: sheet.name,
                schemaPath
            });
        }

        const cases: CaseColumn[] = [];
        for (let column = 4; column <= sheet.columnCount; column += 1) {
            const id = sheet.getCell(1, column).text.trim();
            const hasValues = Array.from({ length: Math.max(sheet.rowCount - 1, 0) }, (_, index) =>
                sheet.getCell(index + 2, column).text.trim()
            ).some(Boolean);
            if (!id && hasValues) {
                recordValidationIssue(issues, "DATA_CASE_ID_MISSING", {
                    message: "A populated case column has no Case ID and was excluded.",
                    sheetName: sheet.name,
                    cellAddress: `${sheet.getColumn(column).letter}1`,
                    excludesCase: true
                });
                continue;
            }
            if (id) cases.push(Object.freeze({ id, column }));
        }

        for (const rowNumber of unknownRows) {
            for (const caseColumn of cases) {
                if (!sheet.getCell(rowNumber, caseColumn.column).text.trim()) continue;
                recordValidationIssue(issues, "DATA_WORKSHEET_FIELD_UNKNOWN", {
                    message: "A populated workbook field is not defined in the product schema.",
                    sheetName: sheet.name,
                    caseId: caseColumn.id,
                    rowNumber,
                    cellAddress: `B${rowNumber}:C${rowNumber}`,
                    excludesCase: true
                });
            }
        }

        indexes.push(Object.freeze({ sheet, channel, descriptorRows, cases }));
    }
    return indexes;
}

export function workbookDescriptorKey(businessArea: string, field: string): string {
    return `${preserveIndexes(businessArea)}|${preserveIndexes(field)}`;
}

function descriptorKey(businessArea: string, field: string): string {
    return workbookDescriptorKey(businessArea, field);
}

function preserveIndexes(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}
