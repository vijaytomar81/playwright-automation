import { lstatSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";

import type { DataValidationIssue } from "@data/validation/validation.types";
import { reportingConfig } from "@config/execution/reporting.config";
import { formatConsoleDiagnostic } from "@framework/execution/errors/console-diagnostics";
import { schemaPathLabels } from "./schema-labels";

export type DataDiagnosticsStatus = "completed" | "completed_with_warnings" | "failed";

export interface GroupedDataDiagnostics {
    readonly errors: readonly DataValidationIssue[];
    readonly warnings: readonly DataValidationIssue[];
}

export interface DataDiagnosticsReport {
    readonly version: 1;
    readonly operation: "generation" | "preparation";
    readonly policy?: string;
    readonly status: DataDiagnosticsStatus;
    readonly createdAt: string;
    readonly selection: Readonly<Record<string, string | undefined>>;
    readonly summary: Readonly<Record<string, number>>;
    readonly generatedFiles?: readonly Readonly<Record<string, string>>[];
    readonly workbookPaths?: readonly string[];
    readonly workbookOutputs?: readonly {
        readonly workbookPath: string;
        readonly outputPath: string;
    }[];
    readonly preparedFiles?: readonly string[];
    readonly workbookDiscovery?: readonly Readonly<Record<string, string | number>>[];
    readonly diagnostics: GroupedDataDiagnostics;
    readonly failureReason?: string;
}

export interface DataDiagnosticsFormatOptions {
    /** Override TTY detection for callers that need deterministic formatted output. */
    readonly color?: boolean;
}

export interface PersistDataDiagnosticsOptions {
    /** Override the normal timestamped diagnostics location with a stable staging file. */
    readonly outputPath?: string;
}

export function persistDataDiagnostics(
    projectRoot: string,
    report: Omit<DataDiagnosticsReport, "version" | "createdAt">,
    options: PersistDataDiagnosticsOptions = {}
): string {
    const reportPath = options.outputPath
        ? path.resolve(projectRoot, options.outputPath)
        : undefined;
    const directory = reportPath
        ? path.dirname(reportPath)
        : path.resolve(projectRoot, reportingConfig.reportRoot, "data-preparation");
    mkdirSync(directory, { recursive: true });
    if (!reportPath) removeExpiredDataDiagnostics(directory);
    const outputPath =
        reportPath ?? path.join(directory, `${localTimestamp()}_data-${report.operation}.json`);
    writeFileSync(
        outputPath,
        `${JSON.stringify({ version: 1, createdAt: new Date().toISOString(), ...report }, null, 2)}\n`,
        "utf8"
    );
    return outputPath;
}

/** Remove expired diagnostics created by data generation or execution preparation. */
export function removeExpiredDataDiagnostics(directory: string, now = Date.now()): void {
    const retentionDays = reportingConfig.retentionDays ?? 30;
    if (!Number.isSafeInteger(retentionDays) || retentionDays < 1) return;
    const cutoff = now - retentionDays * 24 * 60 * 60 * 1000;
    try {
        const directoryStats = lstatSync(directory);
        if (directoryStats.isSymbolicLink() || !directoryStats.isDirectory()) return;
    } catch {
        return;
    }

    let names: string[];
    try {
        names = readdirSync(directory);
    } catch {
        return;
    }
    for (const name of names) {
        if (!/^\d{8}_\d{6}_\d{3}_data-(?:generation|preparation)\.json$/.test(name)) continue;
        const filePath = path.join(directory, name);
        try {
            const fileStats = lstatSync(filePath);
            if (fileStats.isFile() && !fileStats.isSymbolicLink() && fileStats.mtimeMs < cutoff) {
                unlinkSync(filePath);
            }
        } catch {
            // A report may be concurrently written or locked by another process.
        }
    }
}

export function formatDataDiagnostics(
    report: DataDiagnosticsReport,
    projectRoot: string,
    reportPath: string,
    options: DataDiagnosticsFormatOptions = {}
): string {
    const colorOptions = options.color === undefined ? {} : { enabled: options.color };
    if (report.operation === "generation" && report.workbookPaths && report.workbookOutputs) {
        return formatWorkbookResults(report, projectRoot, reportPath, colorOptions);
    }
    const { summary } = report;
    const hasPartialResults =
        report.status === "failed" &&
        ((report.operation === "generation" && (report.generatedFiles?.length ?? 0) > 0) ||
            (report.operation === "preparation" && (report.preparedFiles?.length ?? 0) > 0));
    const statusText = hasPartialResults
        ? `Data ${report.operation} completed with errors (partial results)`
        : `Data ${report.operation} ${report.status.replaceAll("_", " ")}`;
    const lines = [
        formatConsoleDiagnostic(
            statusText,
            report.status === "failed"
                ? "error"
                : report.status === "completed_with_warnings"
                  ? "warning"
                  : "success",
            colorOptions
        ),
        `Scope: ${formatSelection(report.selection)}`
    ];
    if (summary.workbooksExpected !== undefined) {
        lines.push(
            `Workbooks: ${summary.workbooksExpected} expected, ${summary.workbooksFound ?? 0} found`
        );
    }
    if (summary.jsonFilesGenerated !== undefined) {
        const message = `JSON files generated: ${summary.jsonFilesGenerated}`;
        lines.push(
            formatConsoleDiagnostic(
                message,
                summary.jsonFilesGenerated > 0 ? "success" : "info",
                colorOptions
            )
        );
    }
    if (summary.filesPrepared !== undefined) {
        const message = `Data files prepared: ${summary.filesPrepared}`;
        lines.push(
            formatConsoleDiagnostic(
                message,
                summary.filesPrepared > 0 ? "success" : "info",
                colorOptions
            )
        );
    }
    lines.push(
        `${formatConsoleDiagnostic(`Warnings: ${summary.warningCount ?? 0}`, "warning", colorOptions)} | ${formatConsoleDiagnostic(`Errors: ${summary.errorCount ?? 0}`, "error", colorOptions)}`
    );
    if (report.failureReason) {
        lines.push(
            formatConsoleDiagnostic(`Failure: ${report.failureReason}`, "error", colorOptions)
        );
    }

    for (const severity of ["error", "warning"] as const) {
        const issues = report.diagnostics[severity === "error" ? "errors" : "warnings"];
        if (issues.length === 0) continue;
        const color = severity === "error" ? "error" : "warning";
        lines.push(
            "",
            formatConsoleDiagnostic(
                `${severity === "error" ? "Errors" : "Warnings"}:`,
                color,
                colorOptions
            )
        );
        issues.forEach((issue, index) => {
            const location = formatIssueLocation(
                issue as DataValidationIssue & Record<string, unknown>
            );
            lines.push(
                formatConsoleDiagnostic(
                    `${index + 1}. [${issue.code}]${location ? ` ${location}` : ""}`,
                    color,
                    colorOptions
                )
            );
            lines.push(formatConsoleDiagnostic(`   ${issue.message}`, color, colorOptions));
            const expectedChannels = (issue as DataValidationIssue & Record<string, unknown>)
                .expectedChannels;
            if (
                issue.code === "DATA_WORKBOOK_NO_CONFIGURED_CHANNELS" &&
                Array.isArray(expectedChannels) &&
                expectedChannels.every((channel) => typeof channel === "string")
            ) {
                lines.push(`   Expected channels    ${expectedChannels.join(", ")}`);
            }
            const relatedLocations = (issue as DataValidationIssue & Record<string, unknown>)
                .relatedLocations;
            if (Array.isArray(relatedLocations) && relatedLocations.length > 0) {
                const locations = relatedLocations
                    .filter(
                        (location): location is Record<string, unknown> =>
                            typeof location === "object" && location !== null
                    )
                    .map((location) => {
                        const cell =
                            typeof location.cellAddress === "string"
                                ? location.cellAddress
                                : typeof location.columnLetter === "string"
                                  ? `column ${location.columnLetter}`
                                  : undefined;
                        const sheet =
                            typeof location.sheetName === "string" ? `${location.sheetName}!` : "";
                        const caseId =
                            typeof location.caseId === "string" ? ` (case ${location.caseId})` : "";
                        return cell ? `${sheet}${cell}${caseId}` : undefined;
                    })
                    .filter((location): location is string => location !== undefined);
                if (locations.length > 0) {
                    lines.push(
                        formatConsoleDiagnostic(
                            `   Missing payloads: ${locations.join(", ")}`,
                            color,
                            colorOptions
                        )
                    );
                }
            }
        });
    }

    if (report.generatedFiles?.length) {
        lines.push("", formatConsoleDiagnostic("Generated files:", "success", colorOptions));
        for (const file of report.generatedFiles) {
            const label = [file.business, file.brand, file.product, file.channel]
                .filter(Boolean)
                .join(" / ");
            lines.push(
                formatConsoleDiagnostic(`- ${label}: ${file.path}`, "success", colorOptions)
            );
        }
    }
    lines.push(
        "",
        `Diagnostics report: ${path.relative(projectRoot, reportPath).split(path.sep).join("/")}`
    );
    return `${lines.join("\n")}\n`;
}

function formatWorkbookResults(
    report: DataDiagnosticsReport,
    projectRoot: string,
    reportPath: string,
    colorOptions: { enabled?: boolean }
): string {
    const color = (text: string, severity: "success" | "warning" | "error") =>
        formatConsoleDiagnostic(text, severity, colorOptions);
    const partial = report.status === "failed" && (report.generatedFiles?.length ?? 0) > 0;
    const status = partial
        ? "Data generation completed with errors (partial results)"
        : `Data generation ${report.status.replaceAll("_", " ")}`;
    const count = (value: number, severity: "success" | "warning" | "error") =>
        value > 0 ? color(String(value), severity) : String(value);
    const successes = report.summary.jsonFilesGenerated ?? 0;
    const lines = [
        color(
            status,
            report.status === "failed"
                ? "error"
                : report.status === "completed"
                  ? "success"
                  : "warning"
        ),
        "",
        "SUMMARY",
        `Scope             ${formatSelection(report.selection)}`,
        `Workbooks         ${report.summary.workbooksExpected ?? 0} expected | ${report.summary.workbooksFound ?? 0} found`,
        `Success           ${count(successes, "success")} JSON ${successes === 1 ? "file" : "files"} generated`,
        `Warnings          ${count(report.summary.warningCount ?? 0, "warning")}`,
        `Errors            ${count(report.summary.errorCount ?? 0, "error")}`,
        "",
        "WORKBOOK RESULTS"
    ];
    const relative = (file: string) =>
        path.relative(projectRoot, path.resolve(projectRoot, file)).split(path.sep).join("/");
    const groups = new Map<string, { issues: DataValidationIssue[]; outputs: string[] }>();
    const group = (file: string) => {
        const key = relative(file);
        if (!groups.has(key)) groups.set(key, { issues: [], outputs: [] });
        return groups.get(key)!;
    };
    report.workbookPaths?.forEach(group);
    const unassigned: DataValidationIssue[] = [];
    for (const issue of [...report.diagnostics.errors, ...report.diagnostics.warnings]) {
        if (issue.workbookPath) group(issue.workbookPath).issues.push(issue);
        else unassigned.push(issue);
    }
    for (const output of report.workbookOutputs ?? [])
        group(output.workbookPath).outputs.push(output.outputPath);
    const filesByPath = new Map((report.generatedFiles ?? []).map((file) => [file.path, file]));
    let index = 0;
    for (const [workbook, result] of groups) {
        const workbookNumber = ++index;
        let resultIndex = 0;
        const number = () => `${workbookNumber}.${++resultIndex}`;
        lines.push("", `${workbookNumber}. ${workbook}`);
        for (const severity of ["error", "warning"] as const) {
            const issues = result.issues.filter((issue) => issue.severity === severity);
            if (!issues.length) continue;
            lines.push("", color(`   [${severity.toUpperCase()}]`, severity));
            const payloadIssues = issues.filter(
                (issue) => issue.code === "DATA_TOOL_NO_PAYLOAD_CASES"
            );
            if (payloadIssues.length) {
                lines.push(
                    `   ${payloadIssues[0].code}`,
                    `   Field    ${formatSchemaField(payloadIssues[0].schemaPath ?? "pcwMessage.payload")}`
                );
                for (const issue of payloadIssues) {
                    lines.push(`   ${number()} ${issue.channel ?? "Channel"}  No JSON created`);
                    const cells = (issue.relatedLocations ?? [])
                        .map((location) => {
                            const cell =
                                location.cellAddress ??
                                (location.columnLetter ? `column ${location.columnLetter}` : "");
                            return `${cell}${location.caseId ? ` (${location.caseId})` : ""}`.trim();
                        })
                        .filter(Boolean);
                    if (cells.length) lines.push(`         Missing    ${cells.join(", ")}`);
                }
            }
            for (const issue of issues.filter(
                (item) => item.code !== "DATA_TOOL_NO_PAYLOAD_CASES"
            )) {
                if (issue.code === "DATA_CHANNEL_SHEET_MISSING") {
                    lines.push(
                        `   ${number()} ${issue.code}${issue.channel ? ` · ${issue.channel}` : ""}`,
                        `       Expected sheet    ${issue.sheetName ?? "Unknown"}`
                    );
                } else {
                    const location = formatIssueLocation({ ...issue, workbookPath: undefined });
                    lines.push(
                        `   ${number()} ${issue.code}${location ? ` · ${location}` : ""}`,
                        `       ${issue.message}`
                    );
                    if (
                        issue.code === "DATA_WORKBOOK_NO_CONFIGURED_CHANNELS" &&
                        issue.expectedChannels?.length
                    ) {
                        lines.push(
                            `       Expected channels    ${issue.expectedChannels.join(", ")}`
                        );
                    }
                }
            }
        }
        if (result.outputs.length) {
            lines.push("", color("   [SUCCESS]", "success"));
            for (const output of [...new Set(result.outputs)]) {
                const file = filesByPath.get(output);
                const count = file?.caseCount ? ` | ${file.caseCount} cases` : "";
                lines.push(
                    color(
                        `   ${number()} ${file?.channel ?? "Channel"}  JSON created${count}`,
                        "success"
                    ),
                    `         ${output}`
                );
            }
        }
    }
    if (unassigned.length) {
        lines.push("", "RUN DIAGNOSTICS");
        for (const issue of unassigned) {
            lines.push(
                color(
                    `   [${issue.severity.toUpperCase()}] ${issue.code}  ${issue.message}`,
                    issue.severity
                )
            );
        }
    }
    lines.push("", `Diagnostics report: ${relative(reportPath)}`);
    return `${lines.join("\n")}\n`;
}

export function formatIssueLocation(issue: DataValidationIssue & Record<string, unknown>): string {
    const hierarchy = [issue.business, issue.brand, issue.product, issue.channel]
        .filter((value): value is string => typeof value === "string" && value.length > 0)
        .join(" / ");
    const place = [
        typeof issue.sheetName === "string" ? `sheet ${issue.sheetName}` : undefined,
        typeof issue.caseId === "string" ? `case ${issue.caseId}` : undefined,
        typeof issue.cellAddress === "string" ? issue.cellAddress : undefined,
        typeof issue.columnLetter === "string" && typeof issue.cellAddress !== "string"
            ? `column ${issue.columnLetter}`
            : undefined,
        typeof issue.schemaPath === "string"
            ? `field ${formatSchemaField(issue.schemaPath)}`
            : undefined,
        typeof issue.outputPath === "string" ? `output ${issue.outputPath}` : undefined,
        typeof issue.workbookPath === "string" ? `workbook ${issue.workbookPath}` : undefined
    ]
        .filter(Boolean)
        .join(" · ");
    return [hierarchy, place].filter(Boolean).join(" · ");
}

function formatSchemaField(schemaPath: string): string {
    try {
        const labels = schemaPathLabels(schemaPath);
        return `${labels.businessArea.replace(/^Pcw\b/, "PCW")} / ${labels.field}`;
    } catch {
        return schemaPath;
    }
}

export function summarizeDiagnostics(issues: readonly DataValidationIssue[]): {
    warningCount: number;
    errorCount: number;
} {
    return {
        warningCount: issues.filter(({ severity }) => severity === "warning").length,
        errorCount: issues.filter(({ severity }) => severity === "error").length
    };
}

export function groupDiagnostics(issues: readonly DataValidationIssue[]): GroupedDataDiagnostics {
    return {
        errors: issues.filter(({ severity }) => severity === "error"),
        warnings: issues.filter(({ severity }) => severity === "warning")
    };
}

function formatSelection(selection: Readonly<Record<string, string | undefined>>): string {
    const selected = Object.entries(selection).filter((entry): entry is [string, string] =>
        Boolean(entry[1])
    );
    return selected.length
        ? selected.map(([key, value]) => `${key}=${value}`).join(", ")
        : "all configured hierarchy values";
}

function localTimestamp(): string {
    const date = new Date();
    const pad = (value: number, length = 2): string => String(value).padStart(length, "0");
    return `${pad(date.getFullYear(), 4)}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}_${pad(date.getMilliseconds(), 3)}`;
}
