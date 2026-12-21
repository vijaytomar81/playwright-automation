import { FrameworkError } from "@framework/execution/errors/framework-error";
import { durationFormats } from "@reporting/config/reporting-options";

import type {
    EmailTemplateConfiguration,
    OverallStatusConfiguration,
    ReportingConfiguration,
    ReportingSettings
} from "@config/execution/execution.types";
import type {
    ExecutionReportingField,
    SummaryLayoutConfiguration
} from "@reporting/schema/reporting.types";

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

function invalidSettings(area: string, value: string): never {
    throw new FrameworkError({
        category: "configuration",
        code: "INVALID_REPORTING_SETTINGS",
        message: "The reporting settings contain an invalid value.",
        details: { area, value }
    });
}

export function validateOverallStatusConfig(config: OverallStatusConfiguration): void {
    if (
        !config ||
        !["firstAttempt", "finalOutcome"].includes(config.passBasis) ||
        !Number.isFinite(config.stableThresholdPercent) ||
        config.stableThresholdPercent < 0 ||
        config.stableThresholdPercent > 100
    ) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_OVERALL_STATUS_CONFIGURATION",
            message: "Overall status requires a valid pass basis and a threshold from 0 to 100."
        });
    }
}

export function validateEmailTemplateConfiguration(config: EmailTemplateConfiguration): void {
    for (const [name, limit] of Object.entries({
        failedScenarioLimit: config.failedScenarioLimit,
        flakyScenarioLimit: config.flakyScenarioLimit
    })) {
        if (limit !== "all" && (!Number.isSafeInteger(limit) || limit < 1)) {
            throw new Error(`${name} must be a positive whole number or "all".`);
        }
    }
    for (const [name, color] of Object.entries(config.colors)) {
        if (!HEX_COLOR.test(color))
            throw new Error(`Email color ${name} must be a six-digit hex value.`);
    }
}

/** Validate consumer-wide report behavior settings before preparation begins. */
export function validateReportingSettings(
    config: ReportingConfiguration & ReportingSettings
): void {
    if (!config.reportRoot.trim()) invalidSettings("reportRoot", config.reportRoot);
    if (
        config.retentionDays !== undefined &&
        (!Number.isSafeInteger(config.retentionDays) || config.retentionDays < 1)
    ) {
        invalidSettings("retentionDays", String(config.retentionDays));
    }
    if (!config.unspecifiedValue.trim())
        invalidSettings("unspecifiedValue", config.unspecifiedValue);
    if (!(durationFormats as readonly string[]).includes(config.duration.format)) {
        invalidSettings("duration.format", config.duration.format);
    }
    validateOverallStatusConfig(config.overallStatus);
    if (
        typeof config.workbookDiagnostics.includeDataGenerationLogs !== "boolean" ||
        typeof config.workbookDiagnostics.includeFrameworkLogs !== "boolean"
    ) {
        invalidSettings("workbookDiagnostics", JSON.stringify(config.workbookDiagnostics));
    }
    validateEmailTemplateConfiguration(config.emailTemplate);
}

export interface ReportingConfigurationInput {
    readonly fields: readonly ExecutionReportingField[];
    readonly summary: SummaryLayoutConfiguration;
}

function invalid(area: string, value: string): never {
    throw new FrameworkError({
        category: "configuration",
        code: "INVALID_REPORTING_CONFIGURATION",
        message: "The reporting configuration contains an invalid or duplicate entry.",
        details: { area, value }
    });
}

function validateNames(names: readonly string[], area: string): void {
    const seen = new Set<string>();
    for (const name of names) {
        if (
            typeof name !== "string" ||
            !name ||
            name !== name.trim() ||
            [...name].some((character) => character.charCodeAt(0) < 32)
        ) {
            invalid(area, String(name));
        }
        const normalized = name.toLowerCase();
        if (seen.has(normalized)) invalid(area, name);
        seen.add(normalized);
    }
}

/** Validate shared definitions before any reporting output can be generated. */
export function validateReportingConfiguration(config: ReportingConfigurationInput): void {
    const { fields, summary } = config;
    validateNames(
        fields.map(({ field }) => field),
        "execution field names"
    );
    validateNames(
        fields.map(({ label }) => label),
        "execution field labels"
    );
    validateNames(
        summary.map(({ section }) => section),
        "Summary section IDs"
    );
    validateNames(
        summary.map(({ label }) => label),
        "Summary section labels"
    );
    const summaryFields = summary.flatMap(({ fields: sectionFields }) => sectionFields);
    validateNames(
        summaryFields.map(({ field }) => field),
        "Summary field IDs"
    );
    validateNames(
        summaryFields.map(({ label }) => label),
        "Summary field labels"
    );
}
