import { writeFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { hostname, userInfo } from "node:os";

import { Workbook } from "exceljs";

import { FrameworkError } from "@framework/execution/errors/framework-error";
import { evidenceFields } from "@reporting/schema/evidence.schema";
import { overallStatusConfig } from "@reporting/config/overall-status.config";
import { workbookDiagnosticsConfig } from "@reporting/config/workbook-diagnostics.config";
import { summarizeExecution } from "@reporting/ingestion/execution-summary";
import { formatDuration } from "@reporting/utils/format-duration";
import { validateReportingConfiguration } from "@reporting/config/validate-reporting-config";
import { summarySchema } from "@reporting/schema/summary.schema";
import { reportingStyles, worksheetHeaderCategories } from "@reporting/style/reporting.style";
import {
    applyReportingStyle,
    validateReportingStyles
} from "@reporting/style/apply-reporting-style";

import type { DataDiagnosticsReport } from "@data/utils/data-diagnostics-output";
import type { OverallStatusConfiguration } from "@reporting/config/overall-status.config";
import type { FrameworkErrorRecord } from "@framework/execution/errors/error-reporter";
import type { ScreenshotCollection } from "@reporting/evidence/collect-screenshots";
import type { IngestedExecution, ExecutionRecord } from "@reporting/ingestion/native-results";
import type { ExecutionOutcomeSummary } from "@reporting/ingestion/execution-summary";
import type {
    ExecutionReportingField,
    SummaryLayoutConfiguration
} from "@reporting/schema/reporting.types";
import type { Cell } from "exceljs";
import type {
    ReportingCellStyle,
    ReportingStyles,
    ReportingWorksheetName
} from "@reporting/style/reporting.style";

export interface WorkbookDiagnostics {
    readonly preparation?: DataDiagnosticsReport;
    /** Generation diagnostics produced as part of this execution only. */
    readonly generation?: DataDiagnosticsReport;
    readonly frameworkErrors?: readonly FrameworkErrorRecord[];
}

export interface GenerateWorkbookOptions {
    readonly runDirectory: string;
    readonly hierarchyValues: readonly string[];
    readonly startedAt: string;
    readonly execution?: IngestedExecution;
    readonly executionSummary?: ExecutionOutcomeSummary;
    readonly screenshots?: ScreenshotCollection;
    readonly summaryValues?: Readonly<Record<string, unknown>>;
    readonly diagnostics?: WorkbookDiagnostics;
    /** Override the configured data-preparation diagnostics visibility. */
    readonly includeDataGenerationLogs?: boolean;
    /** Override the configured framework diagnostics visibility. */
    readonly includeFrameworkLogs?: boolean;
    readonly fields?: readonly ExecutionReportingField[];
    readonly summary?: SummaryLayoutConfiguration;
    readonly styles?: ReportingStyles;
    readonly overallStatus?: OverallStatusConfiguration;
}

function fail(code: string, message: string, cause?: unknown): never {
    throw new FrameworkError({ category: "reporting", code, message, cause });
}

/** Excel cells are always plain text except for explicitly constructed links. */
function cellText(value: unknown): string {
    if (value === undefined || value === null) return "";
    const text =
        typeof value === "string"
            ? value
            : typeof value === "object"
              ? JSON.stringify(value)
              : String(value);
    return [...text]
        .filter((character) => {
            const code = character.codePointAt(0) ?? 0;
            return code >= 32 || code === 9 || code === 10 || code === 13;
        })
        .join("")
        .slice(0, 32767);
}

function setText(cell: Cell, value: unknown, ...styles: (ReportingCellStyle | undefined)[]): void {
    cell.value = cellText(value);
    cell.alignment = { horizontal: "left", vertical: "top", wrapText: false };
    applyReportingStyle(cell, ...styles);
}

function heading(cell: Cell, ...styles: (ReportingCellStyle | undefined)[]): void {
    applyReportingStyle(cell, ...styles);
    cell.alignment = { horizontal: "left", vertical: "middle", wrapText: false };
}

/** Add left padding to Summary headings and labels without changing their text. */
function indentSummaryLabel(cell: Cell): void {
    cell.alignment = { horizontal: "left", vertical: "middle", indent: 1, wrapText: false };
}

/** Format recognized status values for display while preserving native values. */
function displayStatus(value: unknown): unknown {
    if (typeof value !== "string") return value;
    const status = value.toLowerCase();
    return ["passed", "flaky", "failed", "skipped", "stable", "unstable"].includes(status)
        ? status[0].toUpperCase() + status.slice(1)
        : value;
}

function statusStyle(styles: ReportingStyles, value: unknown): ReportingCellStyle | undefined {
    if (typeof value !== "string") return undefined;
    const status = value.toLowerCase();
    return status === "passed" ||
        status === "flaky" ||
        status === "failed" ||
        status === "skipped" ||
        status === "stable" ||
        status === "unstable"
        ? styles.statuses?.[status]
        : undefined;
}

function statusTextStyle(styles: ReportingStyles, value: unknown): ReportingCellStyle | undefined {
    const color = statusStyle(styles, value)?.fontColor;
    return color ? { fontColor: color } : undefined;
}

function columnStyles(
    styles: ReportingStyles,
    sheetName: ReportingWorksheetName,
    column: string,
    part: "header" | "cell",
    value?: unknown,
    hyperlink = false
): (ReportingCellStyle | undefined)[] {
    const sheet = styles.worksheets?.[sheetName];
    const headerCategory = worksheetHeaderCategories[sheetName];
    const sharedHeader =
        part === "header" && headerCategory ? styles.worksheetHeaders?.[headerCategory] : undefined;
    const evidence = ["All", "Passed", "Failed", "Skipped"].includes(sheetName)
        ? styles.evidenceFields?.[column]
        : undefined;
    return [
        styles.defaults,
        part === "header" ? styles.header : styles.value,
        sharedHeader,
        hyperlink ? styles.hyperlink : undefined,
        part === "cell" && (column === "status" || column === "Status")
            ? statusStyle(styles, value)
            : undefined,
        sheet?.[part],
        evidence?.[part],
        sheet?.columns?.[column]?.[part]
    ];
}

function addFilter(sheet: import("exceljs").Worksheet, columns: number, rows: number): void {
    if (columns > 0) {
        sheet.autoFilter = {
            from: { row: 1, column: 1 },
            to: { row: Math.max(1, rows + 1), column: columns }
        };
    }
}

function table(
    workbook: Workbook,
    name: string,
    labels: readonly string[],
    rows: readonly (readonly unknown[])[],
    styles: ReportingStyles
): void {
    const sheet = workbook.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1 }] });
    const sheetName = name as ReportingWorksheetName;
    labels.forEach((label, index) => {
        const cell = sheet.getCell(1, index + 1);
        setText(cell, label);
        heading(cell, ...columnStyles(styles, sheetName, label, "header"));
    });
    addFilter(sheet, labels.length, rows.length);
    rows.forEach((values, rowIndex) =>
        values.forEach((value, colIndex) => {
            setText(
                sheet.getCell(rowIndex + 2, colIndex + 1),
                labels[colIndex] === "Status" ? displayStatus(value) : value,
                ...columnStyles(styles, sheetName, labels[colIndex], "cell", value)
            );
        })
    );
}

function commonValue(records: readonly ExecutionRecord[], field: string): unknown {
    if (!records.length) return undefined;
    const value = records[0].values[field];
    return value !== undefined &&
        value !== null &&
        value !== "" &&
        records.every((record) => record.values[field] === value)
        ? value
        : undefined;
}

const browserFields = ["browser", "browserChannel", "browserVersion", "headless"] as const;

function metadataState(
    records: readonly ExecutionRecord[],
    fields: readonly string[]
): "shared" | "mixed" | "unavailable" {
    const value = (record: ExecutionRecord, field: string): unknown => record.values[field] ?? "";
    if (
        !records.length ||
        records.every((record) => fields.every((field) => value(record, field) === ""))
    )
        return "unavailable";
    if (
        records.every((record) =>
            fields.every((field) => value(record, field) === value(records[0], field))
        )
    )
        return "shared";
    return "mixed";
}

function summaryDevice(records: readonly ExecutionRecord[]): unknown {
    if (!records.length) return undefined;
    const state = metadataState(records, ["device"]);
    if (state === "unavailable") return "Not recorded";
    if (state === "mixed") return "Refer to respective status sheet for device details";
    return commonValue(records, "device");
}

function summaryValues(
    options: GenerateWorkbookOptions,
    outcomes: ExecutionOutcomeSummary
): Record<string, unknown> {
    const records = options.execution?.records ?? [];
    const executed = records.filter(({ status }) => status !== "skipped");
    const start = options.execution?.startedAt ?? options.startedAt;
    const duration = options.execution?.duration;
    if (!Number.isFinite(Date.parse(start)))
        fail("INVALID_WORKBOOK_TIMESTAMP", "The execution start time is invalid.");
    let user: string | undefined;
    try {
        user = userInfo().username;
    } catch {
        // Some service accounts do not expose a user profile.
    }
    return {
        runId: path.basename(options.runDirectory),
        evidenceDirectory: options.runDirectory,
        machineName: hostname(),
        user,
        device: summaryDevice(executed),
        testsRetried: records.filter(({ attempts }) => attempts.some(({ retry }) => retry > 0))
            .length,
        startedAt: start,
        ...(duration === undefined
            ? {}
            : {
                  duration: formatDuration(duration),
                  finishedAt: new Date(Date.parse(start) + duration).toISOString()
              }),
        ...options.summaryValues,
        totalTests: outcomes.totalTests,
        passed: outcomes.passed,
        flaky: outcomes.flaky,
        failed: outcomes.failed,
        skipped: outcomes.skipped,
        executed: outcomes.executed,
        overallStatus: outcomes.overallStatus,
        totalPassed: outcomes.totalPassed
    };
}

function writeSummary(
    workbook: Workbook,
    options: GenerateWorkbookOptions,
    styles: ReportingStyles
): void {
    const sheet = workbook.addWorksheet("Summary");
    const outcomeSummary =
        options.executionSummary ??
        summarizeExecution(
            options.execution?.records ?? [],
            options.overallStatus ?? overallStatusConfig
        );
    const values = summaryValues(options, outcomeSummary);
    const executed = (options.execution?.records ?? []).filter(
        ({ status }) => status !== "skipped"
    );
    const browserState = metadataState(executed, browserFields);
    setText(
        sheet.getCell("A1"),
        `EXECUTION REPORT | ${options.hierarchyValues.join("-") || "Framework"}`
    );
    heading(sheet.getCell("A1"), styles.defaults, styles.title);
    heading(sheet.getCell("B1"), styles.defaults, styles.title);
    indentSummaryLabel(sheet.getCell("A1"));
    sheet.getRow(1).height = 32;
    for (const column of ["A", "B"] as const) {
        const width = styles.summaryColumnWidths?.[column];
        if (width !== undefined) sheet.getColumn(column).width = width;
    }
    let row = 3;
    for (const section of options.summary ?? summarySchema) {
        if (section.section === "browserDetails" && !executed.length) continue;
        setText(sheet.getCell(row, 1), section.label);
        heading(
            sheet.getCell(row, 1),
            styles.defaults,
            styles.section,
            styles.summarySections?.[section.section]
        );
        heading(
            sheet.getCell(row, 2),
            styles.defaults,
            styles.section,
            styles.summarySections?.[section.section]
        );
        indentSummaryLabel(sheet.getCell(row, 1));
        row++;
        if (section.section === "testExecutionSummary") {
            ["Status", "Count (%)"].forEach((label, index) => {
                const cell = sheet.getCell(row, index + 1);
                setText(cell, label, styles.defaults, styles.summaryTable.header);
                cell.alignment = {
                    horizontal: "left",
                    vertical: "middle",
                    wrapText: false
                };
            });
            row++;
            for (const { field, label } of section.fields) {
                const value = values[field];
                const total = values.totalTests;
                const isCount = [
                    "totalTests",
                    "passed",
                    "flaky",
                    "failed",
                    "skipped",
                    "totalPassed",
                    "executed"
                ].includes(field);
                const rowStyle = statusStyle(styles, field) ?? styles.summaryTable.neutral;
                const fieldStyle = styles.summaryFields?.[field];
                setText(
                    sheet.getCell(row, 1),
                    label,
                    styles.defaults,
                    styles.label,
                    rowStyle,
                    fieldStyle?.label
                );
                indentSummaryLabel(sheet.getCell(row, 1));
                const count = sheet.getCell(row, 2);
                setText(count, value, styles.defaults, styles.value, rowStyle, fieldStyle?.value);
                if (isCount && typeof value === "number" && Number.isFinite(value)) {
                    count.value = value;
                    if (field === "totalTests") {
                        count.numFmt = "0";
                    } else if (typeof total === "number" && Number.isFinite(total) && total >= 0) {
                        const percent =
                            outcomeSummary.roundedPercentages[
                                field as keyof typeof outcomeSummary.roundedPercentages
                            ] ?? 0;
                        count.numFmt = `0" (${percent}%)"`;
                    }
                }
                count.alignment = { horizontal: "left", vertical: "middle", wrapText: false };
                row++;
            }
            row++;
            continue;
        }
        for (const { field, label } of section.fields) {
            if (
                section.section === "browserDetails" &&
                browserState !== "shared" &&
                field !== "browser"
            )
                continue;
            const value =
                section.section === "browserDetails"
                    ? browserState === "mixed"
                        ? "Refer to respective status sheet for browser details"
                        : browserState === "unavailable" ||
                            commonValue(executed, "browser") === undefined
                          ? "Not recorded"
                          : commonValue(executed, field)
                    : values[field];
            const fieldStyle = styles.summaryFields?.[field];
            setText(sheet.getCell(row, 1), label, styles.defaults, styles.label, fieldStyle?.label);
            indentSummaryLabel(sheet.getCell(row, 1));
            setText(
                sheet.getCell(row++, 2),
                value,
                styles.defaults,
                field === "overallStatus" ? statusTextStyle(styles, value) : undefined,
                styles.value,
                fieldStyle?.value
            );
            sheet.getCell(row - 1, 2).alignment = {
                horizontal: "left",
                vertical: "middle",
                wrapText: false
            };
        }
        row++;
    }
    if (styles.summaryBorder) {
        const side = {
            style: styles.summaryBorder.style,
            color: { argb: `FF${styles.summaryBorder.color.slice(1).toUpperCase()}` }
        };
        sheet.eachRow((summaryRow) => {
            for (let column = 1; column <= 2; column++) {
                summaryRow.getCell(column).border = {
                    top: side,
                    bottom: side,
                    left: side,
                    right: side
                };
            }
        });
    }
}

function safeScreenshotLink(link: string | undefined): link is string {
    return typeof link === "string" && /^screenshots\/[A-Za-z0-9_-]+\.(png|jpg|webp)$/.test(link);
}

function writeExecutionSheet(
    workbook: Workbook,
    name: string,
    indexes: readonly number[],
    records: readonly ExecutionRecord[],
    fields: readonly ExecutionReportingField[],
    styles: ReportingStyles,
    screenshots?: ScreenshotCollection
): void {
    const sheet = workbook.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1 }] });
    fields.forEach(({ label }, index) => {
        const cell = sheet.getCell(1, index + 1);
        setText(cell, label);
        heading(
            cell,
            ...columnStyles(styles, name as ReportingWorksheetName, fields[index].field, "header")
        );
    });
    addFilter(sheet, fields.length, indexes.length);
    indexes.forEach((recordIndex, rowIndex) => {
        const record = records[recordIndex];
        fields.forEach((definition, colIndex) => {
            const cell = sheet.getCell(rowIndex + 2, colIndex + 1);
            if (definition.field === "screenshot") {
                const link = screenshots?.records[recordIndex]?.link;
                if (safeScreenshotLink(link)) {
                    cell.value = {
                        text: definition.linkText ?? "View Screenshot",
                        hyperlink: link
                    };
                    applyReportingStyle(
                        cell,
                        ...columnStyles(
                            styles,
                            name as ReportingWorksheetName,
                            definition.field,
                            "cell",
                            undefined,
                            true
                        )
                    );
                    cell.alignment = { horizontal: "left", vertical: "top", wrapText: false };
                } else
                    setText(
                        cell,
                        "",
                        ...columnStyles(
                            styles,
                            name as ReportingWorksheetName,
                            definition.field,
                            "cell"
                        )
                    );
            } else {
                const rawValue = record.values[definition.field];
                const value =
                    definition.field === "duration" && typeof rawValue === "number"
                        ? formatDuration(rawValue)
                        : definition.field === "status"
                          ? displayStatus(rawValue)
                          : rawValue;
                setText(
                    cell,
                    value,
                    ...columnStyles(
                        styles,
                        name as ReportingWorksheetName,
                        definition.field,
                        "cell",
                        value
                    )
                );
            }
        });
    });
}

function writeDiagnostics(
    workbook: Workbook,
    options: GenerateWorkbookOptions,
    styles: ReportingStyles
): void {
    const addTable = (
        name: string,
        labels: readonly string[],
        rows: readonly (readonly unknown[])[]
    ): void => table(workbook, name, labels, rows, styles);
    const execution = options.execution;
    if (execution?.missingFields.length) {
        addTable(
            "Missing Reporting Fields",
            ["Field Name", "Field Value", "Affected Tests", "Occurrences"],
            execution.missingFields.map(({ field, value, affectedTests, occurrences }) => [
                field,
                value,
                affectedTests.join(", "),
                occurrences
            ])
        );
    }
    const includeDataGenerationLogs =
        options.includeDataGenerationLogs ?? workbookDiagnosticsConfig.includeDataGenerationLogs;
    const includeFrameworkLogs =
        options.includeFrameworkLogs ?? workbookDiagnosticsConfig.includeFrameworkLogs;
    const preparation = includeDataGenerationLogs ? options.diagnostics?.preparation : undefined;
    const generation = includeDataGenerationLogs ? options.diagnostics?.generation : undefined;
    if (preparation) {
        addTable(
            "Data Preparation",
            ["Status", "Operation", "Summary", "Prepared Files"],
            [
                [
                    preparation.status,
                    preparation.operation,
                    preparation.summary,
                    (preparation.preparedFiles ?? []).join("\n")
                ]
            ]
        );
    }
    if (generation) {
        addTable(
            "Data Generation",
            ["Status", "Summary", "Generated Files"],
            [
                [
                    generation.status,
                    generation.summary,
                    (generation.generatedFiles ?? []).map(cellText).join("\n")
                ]
            ]
        );
    }
    for (const [name, issues] of [
        [
            "Data Validation Errors",
            [...(preparation?.diagnostics.errors ?? []), ...(generation?.diagnostics.errors ?? [])]
        ],
        [
            "Data Validation Warnings",
            [
                ...(preparation?.diagnostics.warnings ?? []),
                ...(generation?.diagnostics.warnings ?? [])
            ]
        ]
    ] as const) {
        if (issues.length)
            addTable(
                name,
                [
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
                issues.map((issue) => [
                    issue.code,
                    issue.category,
                    issue.message,
                    issue.business,
                    issue.brand,
                    issue.product,
                    issue.channel,
                    issue.caseId,
                    issue.workbookPath,
                    issue.sheetName,
                    issue.cellAddress
                ])
            );
    }
    const frameworkErrors = includeFrameworkLogs
        ? (options.diagnostics?.frameworkErrors ?? [])
        : [];
    if (frameworkErrors.length)
        addTable(
            "Framework Errors",
            ["Created At", "Category", "Code", "Message", "Details"],
            frameworkErrors.map((error) => [
                error.createdAt,
                error.category,
                error.code,
                error.message,
                error.details
            ])
        );
    if (execution?.globalErrors.length)
        addTable(
            "Execution Errors",
            ["Message"],
            execution.globalErrors.map((error) => [error])
        );
    const warnings = [
        ...(execution?.warnings ?? []),
        ...(options.screenshots?.warnings ?? []).map(
            ({ nativeId, retry, code }) => `${code}: ${nativeId} (retry ${retry})`
        )
    ];
    if (warnings.length)
        addTable(
            "Reporting Warnings",
            ["Message"],
            warnings.map((warning) => [warning])
        );
}

/**
 * Write one workbook directly under the existing run directory. The caller
 * supplies execution-scoped diagnostics and screenshot links from M02/M03.
 */
export async function generateWorkbook(options: GenerateWorkbookOptions): Promise<string> {
    if (!path.isAbsolute(options.runDirectory))
        fail("INVALID_WORKBOOK_DIRECTORY", "The run directory must be absolute.");
    let run: string;
    try {
        run = await realpath(options.runDirectory);
        if (!(await stat(run)).isDirectory())
            fail("INVALID_WORKBOOK_DIRECTORY", "The run directory is unavailable.");
    } catch (cause) {
        fail("INVALID_WORKBOOK_DIRECTORY", "The run directory is unavailable.", cause);
    }
    const records = options.execution?.records ?? [];
    validateReportingConfiguration({
        fields: options.fields ?? evidenceFields,
        summary: options.summary ?? summarySchema
    });
    const styles = options.styles ?? reportingStyles;
    validateReportingStyles(
        styles,
        options.fields ?? evidenceFields,
        options.summary ?? summarySchema
    );
    if (
        options.screenshots &&
        (options.screenshots.records.length !== records.length ||
            options.screenshots.records.some(
                (entry, index) =>
                    entry.nativeId !== records[index].nativeId ||
                    entry.project !== records[index].project
            ))
    ) {
        fail(
            "INVALID_SCREENSHOT_RECORDS",
            "Screenshot records do not match the execution records."
        );
    }
    const workbook = new Workbook();
    workbook.creator = "Playwright Reporting";
    writeSummary(workbook, options, styles);
    const present = new Set(options.execution?.presentFields ?? []);
    const fields = (options.fields ?? evidenceFields)
        .filter(({ field }) => present.has(field))
        .slice()
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const statuses = new Set(records.map(({ status }) => status));
    if (statuses.size >= 2)
        writeExecutionSheet(
            workbook,
            "All",
            records.map((_, index) => index),
            records,
            fields,
            styles,
            options.screenshots
        );
    for (const [status, name] of [
        ["passed", "Passed"],
        ["failed", "Failed"],
        ["skipped", "Skipped"]
    ] as const) {
        const indexes = records.flatMap((record, index) =>
            record.status === status ? [index] : []
        );
        if (indexes.length)
            writeExecutionSheet(
                workbook,
                name,
                indexes,
                records,
                fields,
                styles,
                options.screenshots
            );
    }
    writeDiagnostics(workbook, options, styles);
    const stem = path.basename(path.resolve(options.runDirectory));
    if (
        !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(stem) ||
        stem.endsWith(".") ||
        /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(stem)
    ) {
        fail("INVALID_WORKBOOK_NAME", "The run directory name is not a portable workbook name.");
    }
    try {
        const buffer = await workbook.xlsx.writeBuffer();
        const file = path.join(run, `${stem}.xlsx`);
        try {
            await writeFile(file, Buffer.from(new Uint8Array(buffer)), { flag: "wx" });
        } catch (cause) {
            if (cause instanceof Error && "code" in cause && cause.code === "EEXIST") {
                fail("WORKBOOK_NAME_CONFLICT", "The execution workbook already exists.");
            }
            throw cause;
        }
        return file;
    } catch (cause) {
        if (cause instanceof FrameworkError) throw cause;
        fail("WORKBOOK_WRITE_FAILED", "The execution workbook could not be written.", cause);
    }
}
