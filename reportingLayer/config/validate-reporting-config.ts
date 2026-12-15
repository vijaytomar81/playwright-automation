import { FrameworkError } from "@framework/execution/errors/framework-error";

import type {
    ExecutionReportingField,
    SummaryLayoutConfiguration
} from "@reporting/schema/reporting.types";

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
