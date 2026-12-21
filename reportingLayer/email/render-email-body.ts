import { readFile } from "node:fs/promises";
import path from "node:path";

import type { FullResult } from "@playwright/test/reporter";
import { reportingConfig } from "@config/execution/reporting.config";
import type { EmailTemplateConfiguration } from "@config/execution/execution.types";
import { validateEmailTemplateConfiguration } from "@reporting/config/validate-reporting-config";
import type { ExecutionOutcomeSummary } from "@reporting/ingestion/execution-summary";
import type { ExecutionRecord } from "@reporting/ingestion/native-results";
import { formatDuration } from "@reporting/utils/format-duration";

export interface EmailReportDetail {
    readonly label: string;
    readonly value: string;
}

export interface EmailReportLink {
    readonly label: string;
    readonly url: string;
}

export interface EmailBodyOptions {
    readonly runTitle: string;
    readonly runId: string;
    readonly resultStatus: FullResult["status"];
    readonly details: readonly EmailReportDetail[];
    readonly summary: ExecutionOutcomeSummary;
    readonly links?: readonly EmailReportLink[];
    readonly configuration?: EmailTemplateConfiguration;
}

const TEMPLATE_PATH = path.join(__dirname, "templates", "execution-email.md");
const TEMPLATE_TOKEN = /\{\{([A-Z_]+)\}\}/g;

function escapeHtml(value: unknown): string {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function runStatusLine(options: EmailBodyOptions): string {
    const { summary, resultStatus } = options;
    if (summary.failed > 0) {
        return `COMPLETED WITH FAILURES · ${summary.totalPassed} OF ${summary.totalTests} EVENTUALLY PASSED`;
    }
    if (resultStatus === "interrupted") return "RUN INTERRUPTED";
    if (resultStatus === "timedout") return "RUN TIMED OUT";
    if (resultStatus === "failed") return "COMPLETED WITH ERRORS";
    return `COMPLETED · ${summary.totalPassed} OF ${summary.totalTests} PASSED`;
}

function metric(
    label: string,
    value: number | string,
    color: string,
    configuration: EmailTemplateConfiguration
): string {
    return `<td width="16.66%" align="center" valign="top" style="padding:16px 4px;border-right:1px solid ${configuration.colors.border};">
<div style="font-family:Arial,Helvetica,sans-serif;font-size:26px;line-height:32px;font-weight:bold;color:${color};">${escapeHtml(value)}</div>
<div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:${configuration.colors.mutedText};text-transform:uppercase;">${escapeHtml(label)}</div>
</td>`;
}

function renderMetrics(
    summary: ExecutionOutcomeSummary,
    configuration: EmailTemplateConfiguration
): string {
    const colors = configuration.colors;
    return [
        metric("Total", summary.totalTests, colors.text, configuration),
        metric("Passed", summary.passed, colors.passed, configuration),
        metric("Failed", summary.failed, colors.failed, configuration),
        metric("Flaky", summary.flaky, colors.flaky, configuration),
        metric("Skipped", summary.skipped, colors.skipped, configuration),
        metric("Pass rate", `${summary.passRate.toFixed(1)}%`, colors.text, configuration)
    ].join("");
}

function renderProgress(
    summary: ExecutionOutcomeSummary,
    configuration: EmailTemplateConfiguration
): string {
    const colors = configuration.colors;
    const segments = [
        ["passed", summary.percentages.passed, colors.passed],
        ["flaky", summary.percentages.flaky, colors.flaky],
        ["failed", summary.percentages.failed, colors.failed],
        ["skipped", summary.percentages.skipped, colors.skipped]
    ] as const;
    const cells = segments
        .filter(([, percentage]) => percentage > 0)
        .map(
            ([label, percentage, color]) =>
                `<td aria-label="${label}" width="${percentage.toFixed(2)}%" bgcolor="${color}" style="height:10px;background-color:${color};font-size:0;line-height:0;">&nbsp;</td>`
        )
        .join("");
    return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>${cells}</tr></table>`;
}

function scenarioError(record: ExecutionRecord): string {
    const value = record.values.error ?? record.values.failureReason;
    return typeof value === "string" && value.length > 0 ? value : "No error message was recorded.";
}

function scenarioDuration(record: ExecutionRecord): string {
    return formatDuration(record.attempts.reduce((total, attempt) => total + attempt.duration, 0));
}

function scenarioRow(
    record: ExecutionRecord,
    showError: boolean,
    configuration: EmailTemplateConfiguration
): string {
    const metadata = `${scenarioDuration(record)} · ${record.attempts.length} ${record.attempts.length === 1 ? "attempt" : "attempts"}`;
    return `<tr>
<td style="padding:12px 8px;border-top:1px solid ${configuration.colors.border};font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
<td style="font-size:15px;line-height:21px;font-weight:bold;color:${configuration.colors.text};">${escapeHtml(record.title)}</td>
<td align="right" nowrap style="font-size:12px;line-height:18px;color:${configuration.colors.mutedText};">${escapeHtml(metadata)}</td>
</tr></table>
<div style="font-size:12px;line-height:18px;color:${configuration.colors.mutedText};">${escapeHtml(record.project)} · ${escapeHtml(record.file)}</div>
${showError ? `<div style="font-size:13px;line-height:19px;color:${configuration.colors.failed};padding-top:4px;">${escapeHtml(scenarioError(record))}</div>` : ""}
</td>
</tr>`;
}

function renderScenarioSection(
    title: string,
    records: readonly ExecutionRecord[],
    limit: number | "all",
    color: string,
    showError: boolean,
    configuration: EmailTemplateConfiguration,
    allScenariosUrl?: string
): string {
    if (records.length === 0) return "";
    const shown = limit === "all" ? records : records.slice(0, limit);
    const countLabel =
        shown.length === records.length
            ? `${title} (${records.length})`
            : `${title} · showing ${shown.length} of ${records.length}`;
    const link =
        shown.length < records.length
            ? allScenariosUrl
                ? `<div style="padding:8px;font-size:14px;"><a href="${escapeHtml(allScenariosUrl)}" style="color:${configuration.colors.link};">View all ${records.length} ${title.toLowerCase()}</a></div>`
                : `<div style="padding:8px;font-size:12px;color:${configuration.colors.mutedText};">Showing ${shown.length} of ${records.length}. See the full report for all scenarios.</div>`
            : "";
    return `<tr><td style="padding:18px 22px 4px;font-family:Arial,Helvetica,sans-serif;font-size:19px;line-height:25px;font-weight:bold;color:${color};">${escapeHtml(countLabel)}</td></tr>
<tr><td style="padding:0 14px 8px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${shown.map((record) => scenarioRow(record, showError, configuration)).join("")}</table>${link}</td></tr>`;
}

function renderDetails(
    details: readonly EmailReportDetail[],
    configuration: EmailTemplateConfiguration
): string {
    return details
        .map(
            ({ label, value }) =>
                `<tr><td width="30%" style="padding:7px 8px;border-bottom:1px solid ${configuration.colors.border};font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${configuration.colors.mutedText};">${escapeHtml(label)}</td><td style="padding:7px 8px;border-bottom:1px solid ${configuration.colors.border};font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${configuration.colors.text};">${escapeHtml(value)}</td></tr>`
        )
        .join("");
}

function safeHttpUrl(value: string | undefined): string | undefined {
    if (!value) return undefined;
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol) ? url.toString() : undefined;
    } catch {
        return undefined;
    }
}

function renderLinks(
    links: readonly EmailReportLink[] = [],
    configuration: EmailTemplateConfiguration
): string {
    return links
        .flatMap(({ label, url }) => {
            const safeUrl = safeHttpUrl(url);
            return safeUrl
                ? [
                      `<a href="${escapeHtml(safeUrl)}" style="color:${configuration.colors.link};font-family:Arial,Helvetica,sans-serif;font-size:13px;">${escapeHtml(label)}</a>`
                  ]
                : [];
        })
        .join(`<span style="color:${configuration.colors.mutedText};padding:0 10px;">|</span>`);
}

export async function renderEmailBody(options: EmailBodyOptions): Promise<string> {
    const configuration = options.configuration ?? reportingConfig.emailTemplate;
    validateEmailTemplateConfiguration(configuration);
    const template = await readFile(TEMPLATE_PATH, "utf8");
    const failed = options.summary.failedRecords;
    const flaky = options.summary.flakyRecords;
    const allScenariosUrl = safeHttpUrl(
        options.links?.find(({ label }) => label.toLowerCase() === "all scenarios")?.url
    );
    const colors = configuration.colors;
    const tokens: Readonly<Record<string, string>> = {
        COLOR_BRAND: colors.brand,
        COLOR_HEADER_TEXT: colors.headerText,
        COLOR_PAGE: colors.pageBackground,
        COLOR_SURFACE: colors.surface,
        COLOR_TEXT: colors.text,
        COLOR_MUTED: colors.mutedText,
        COLOR_BORDER: colors.border,
        COLOR_LINK: colors.link,
        COLOR_PASSED: colors.passed,
        COLOR_FAILED: colors.failed,
        COLOR_FLAKY: colors.flaky,
        COLOR_SKIPPED: colors.skipped,
        RUN_TITLE: escapeHtml(options.runTitle),
        RUN_ID: escapeHtml(options.runId),
        RUN_STATUS: escapeHtml(runStatusLine(options)),
        METRICS: renderMetrics(options.summary, configuration),
        PROGRESS: renderProgress(options.summary, configuration),
        FAILED_SECTION: renderScenarioSection(
            "Failed scenarios",
            failed,
            configuration.failedScenarioLimit,
            colors.failed,
            true,
            configuration,
            allScenariosUrl
        ),
        FLAKY_SECTION: renderScenarioSection(
            "Flaky scenarios",
            flaky,
            configuration.flakyScenarioLimit,
            colors.flaky,
            false,
            configuration,
            allScenariosUrl
        ),
        RUN_DETAILS: renderDetails(options.details, configuration),
        WORKBOOK_NAME: escapeHtml(`${options.runId}.xlsx`),
        REPORT_LINKS: renderLinks(options.links, configuration)
    };

    const rendered = template.replace(TEMPLATE_TOKEN, (_match, name: string) => {
        const value = tokens[name];
        if (value === undefined) throw new Error(`Unknown email template placeholder: ${name}`);
        return value;
    });
    TEMPLATE_TOKEN.lastIndex = 0;
    if (TEMPLATE_TOKEN.test(rendered)) throw new Error("Unresolved email template placeholder.");
    TEMPLATE_TOKEN.lastIndex = 0;
    return rendered;
}
