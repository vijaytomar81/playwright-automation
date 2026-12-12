import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import type { DataValidationIssue } from "@data/validation/validation.types";
import { reportingConfig } from "@config/execution/reporting.config";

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
    readonly preparedFiles?: readonly string[];
    readonly workbookDiscovery?: readonly Readonly<Record<string, string | number>>[];
    readonly diagnostics: GroupedDataDiagnostics;
    readonly failureReason?: string;
}

export function persistDataDiagnostics(
    projectRoot: string,
    report: Omit<DataDiagnosticsReport, "version" | "createdAt">
): string {
    const directory = path.resolve(projectRoot, reportingConfig.reportRoot, "data-preparation");
    mkdirSync(directory, { recursive: true });
    const reportPath = path.join(directory, `${localTimestamp()}_data-${report.operation}.json`);
    writeFileSync(
        reportPath,
        `${JSON.stringify({ version: 1, createdAt: new Date().toISOString(), ...report }, null, 2)}\n`,
        "utf8"
    );
    return reportPath;
}

export function formatDataDiagnostics(
    report: DataDiagnosticsReport,
    projectRoot: string,
    reportPath: string
): string {
    const { summary } = report;
    const lines = [
        `Data ${report.operation} ${report.status.replaceAll("_", " ")}`,
        `Scope: ${formatSelection(report.selection)}`
    ];
    if (summary.workbooksExpected !== undefined) {
        lines.push(
            `Workbooks: ${summary.workbooksExpected} expected, ${summary.workbooksFound ?? 0} found`
        );
    }
    if (summary.jsonFilesGenerated !== undefined) {
        lines.push(`JSON files generated: ${summary.jsonFilesGenerated}`);
    }
    if (summary.filesPrepared !== undefined) {
        lines.push(`Data files prepared: ${summary.filesPrepared}`);
    }
    lines.push(`Warnings: ${summary.warningCount ?? 0} | Errors: ${summary.errorCount ?? 0}`);
    if (report.failureReason) lines.push(`Failure: ${report.failureReason}`);

    for (const severity of ["error", "warning"] as const) {
        const issues = report.diagnostics[severity === "error" ? "errors" : "warnings"];
        if (issues.length === 0) continue;
        lines.push("", `${severity === "error" ? "Errors" : "Warnings"}:`);
        issues.forEach((issue, index) => {
            const location = formatIssueLocation(
                issue as DataValidationIssue & Record<string, unknown>
            );
            lines.push(`${index + 1}. [${issue.code}]${location ? ` ${location}` : ""}`);
            lines.push(`   ${issue.message}`);
        });
    }

    if (report.generatedFiles?.length) {
        lines.push("", "Generated files:");
        for (const file of report.generatedFiles) {
            const label = [file.business, file.brand, file.product, file.channel]
                .filter(Boolean)
                .join(" / ");
            lines.push(`- ${label}: ${file.path}`);
        }
    }
    lines.push(
        "",
        `Diagnostics report: ${path.relative(projectRoot, reportPath).split(path.sep).join("/")}`
    );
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
        typeof issue.outputPath === "string" ? `output ${issue.outputPath}` : undefined,
        typeof issue.workbookPath === "string" ? `workbook ${issue.workbookPath}` : undefined
    ]
        .filter(Boolean)
        .join(" · ");
    return [hierarchy, place].filter(Boolean).join(" · ");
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
