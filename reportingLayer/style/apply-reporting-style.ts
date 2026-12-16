import { FrameworkError } from "@framework/execution/errors/framework-error";
import { reportingWorksheetNames } from "./reporting.style";

import type { Cell } from "exceljs";
import type {
    ExecutionReportingField,
    SummaryLayoutConfiguration
} from "@reporting/schema/reporting.types";
import type { ReportingCellStyle, ReportingStyles } from "./reporting.style";

/** Column names used by diagnostic worksheets. */
const diagnosticColumns: Readonly<Record<string, readonly string[]>> = {
    "Missing Reporting Fields": ["Field Name", "Field Value", "Affected Tests", "Occurrences"],
    "Data Preparation": ["Status", "Operation", "Summary", "Prepared Files"],
    "Data Generation": ["Status", "Summary", "Generated Files"],
    "Data Validation Errors": [
        "Code",
        "Category",
        "Message",
        "Business",
        "Brand",
        "Product",
        "Channel",
        "Case Id",
        "Workbook",
        "Sheet",
        "Cell"
    ],
    "Data Validation Warnings": [
        "Code",
        "Category",
        "Message",
        "Business",
        "Brand",
        "Product",
        "Channel",
        "Case Id",
        "Workbook",
        "Sheet",
        "Cell"
    ],
    "Framework Errors": ["Created At", "Category", "Code", "Message", "Details"],
    "Execution Errors": ["Message"],
    "Reporting Warnings": ["Message"]
};

function invalid(path: string): never {
    throw new FrameworkError({
        category: "configuration",
        code: "INVALID_REPORTING_STYLE",
        message: "The reporting style configuration is invalid.",
        details: { path }
    });
}

function object(value: unknown, path: string): Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value)) invalid(path);
    return value as Record<string, unknown>;
}

function keys(value: Record<string, unknown>, allowed: readonly string[], path: string): void {
    for (const key of Object.keys(value)) if (!allowed.includes(key)) invalid(`${path}.${key}`);
}

function validateStyle(value: unknown, path: string): void {
    const style = object(value, path);
    keys(
        style,
        ["backgroundColor", "fontColor", "fontName", "fontSize", "bold", "italic", "underline"],
        path
    );
    for (const [key, entry] of Object.entries(style)) {
        if (entry === undefined) continue;
        if (key === "backgroundColor" || key === "fontColor") {
            if (typeof entry !== "string" || !/^#[0-9a-f]{6}$/i.test(entry))
                invalid(`${path}.${key}`);
        } else if (key === "fontName") {
            if (
                typeof entry !== "string" ||
                !entry.trim() ||
                entry !== entry.trim() ||
                entry.length > 100
            )
                invalid(`${path}.${key}`);
        } else if (key === "fontSize") {
            if (typeof entry !== "number" || !Number.isFinite(entry) || entry < 1 || entry > 409)
                invalid(`${path}.${key}`);
        } else if (typeof entry !== "boolean") invalid(`${path}.${key}`);
    }
}

function validateColumns(value: unknown, path: string): void {
    const column = object(value, path);
    keys(column, ["header", "cell"], path);
    for (const [key, style] of Object.entries(column))
        if (style !== undefined) validateStyle(style, `${path}.${key}`);
}

export function validateReportingStyles(
    styles: ReportingStyles,
    fields: readonly ExecutionReportingField[],
    summary: SummaryLayoutConfiguration
): void {
    const root = object(styles, "styles");
    keys(
        root,
        [
            "defaults",
            "title",
            "section",
            "label",
            "value",
            "header",
            "hyperlink",
            "worksheetHeaders",
            "summaryTable",
            "summaryColumnWidths",
            "summaryBorder",
            "summarySections",
            "summaryFields",
            "evidenceFields",
            "worksheets",
            "statuses"
        ],
        "styles"
    );
    for (const key of ["defaults", "title", "section", "label", "value", "header", "hyperlink"])
        validateStyle(root[key], key);
    if (root.worksheetHeaders !== undefined) {
        const headers = object(root.worksheetHeaders, "worksheetHeaders");
        keys(headers, ["failed", "warning"], "worksheetHeaders");
        for (const [key, style] of Object.entries(headers))
            if (style !== undefined) validateStyle(style, `worksheetHeaders.${key}`);
    }
    const summaryTable = object(root.summaryTable, "summaryTable");
    keys(summaryTable, ["header", "neutral"], "summaryTable");
    validateStyle(summaryTable.header, "summaryTable.header");
    validateStyle(summaryTable.neutral, "summaryTable.neutral");
    if (root.summaryBorder !== undefined) {
        const border = object(root.summaryBorder, "summaryBorder");
        keys(border, ["color", "style"], "summaryBorder");
        if (typeof border.color !== "string" || !/^#[0-9a-f]{6}$/i.test(border.color))
            invalid("summaryBorder.color");
        if (
            typeof border.style !== "string" ||
            !["thin", "medium", "thick", "mediumDashed", "dotted", "double", "hair"].includes(
                border.style
            )
        )
            invalid("summaryBorder.style");
    }
    if (root.summaryColumnWidths !== undefined) {
        const widths = object(root.summaryColumnWidths, "summaryColumnWidths");
        keys(widths, ["A", "B"], "summaryColumnWidths");
        for (const [column, width] of Object.entries(widths)) {
            if (
                width !== undefined &&
                (typeof width !== "number" || !Number.isFinite(width) || width <= 0 || width > 255)
            )
                invalid(`summaryColumnWidths.${column}`);
        }
    }
    for (const [key, allowed] of [
        ["summarySections", summary.map(({ section }) => section)],
        ["summaryFields", summary.flatMap(({ fields: items }) => items.map(({ field }) => field))],
        ["evidenceFields", fields.map(({ field }) => field)],
        ["worksheets", [...reportingWorksheetNames]],
        ["statuses", ["passed", "flaky", "failed", "skipped", "stable", "unstable"]]
    ] as const) {
        if (root[key] === undefined) continue;
        for (const [id, value] of Object.entries(object(root[key], key))) {
            const path = `${key}.${id}`;
            if (!(allowed as readonly string[]).includes(id)) invalid(path);
            if (key === "summaryFields") {
                const field = object(value, path);
                keys(field, ["label", "value"], path);
                for (const [part, style] of Object.entries(field))
                    if (style !== undefined) validateStyle(style, `${path}.${part}`);
            } else if (key === "evidenceFields") validateColumns(value, path);
            else if (key === "worksheets") {
                const sheet = object(value, path);
                keys(sheet, ["header", "cell", "columns"], path);
                for (const part of ["header", "cell"])
                    if (sheet[part] !== undefined) validateStyle(sheet[part], `${path}.${part}`);
                if (sheet.columns !== undefined) {
                    const columns = object(sheet.columns, `${path}.columns`);
                    const names = diagnosticColumns[id] ?? fields.map(({ field }) => field);
                    for (const [name, style] of Object.entries(columns)) {
                        if (!names.includes(name)) invalid(`${path}.columns.${name}`);
                        validateColumns(style, `${path}.columns.${name}`);
                    }
                }
            } else validateStyle(value, path);
        }
    }
}

/** Later styles override only the properties they specify. */
export function applyReportingStyle(
    cell: Cell,
    ...styles: (ReportingCellStyle | undefined)[]
): void {
    const style = Object.assign({}, ...styles.filter(Boolean)) as ReportingCellStyle;
    const color = (hex: string): string => `FF${hex.slice(1).toUpperCase()}`;
    cell.font = {
        name: style.fontName,
        size: style.fontSize,
        color: style.fontColor ? { argb: color(style.fontColor) } : undefined,
        bold: style.bold,
        italic: style.italic,
        underline: style.underline
    };
    if (style.backgroundColor) {
        cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: color(style.backgroundColor) }
        };
    }
}
