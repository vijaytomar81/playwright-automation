import type { TestInfo } from "@playwright/test";

import type { EvidenceField } from "@reporting/schema/evidence.schema";

/** Input accepted for a schema-defined reporting field. Values are attached as text. */
export type ReportingFieldValue = unknown;

export type ReportingFieldValues = Readonly<Partial<Record<EvidenceField, ReportingFieldValue>>>;

function toReportingString(value: unknown): string {
    if (typeof value === "string") return value;
    if (value instanceof Date) {
        return Number.isFinite(value.getTime()) ? value.toISOString() : String(value);
    }
    if (typeof value === "bigint" || typeof value === "symbol") return String(value);
    if (value === null || typeof value !== "object") return String(value);

    try {
        const serialized = JSON.stringify(value, (_key, nestedValue: unknown) =>
            typeof nestedValue === "bigint" ? String(nestedValue) : nestedValue
        );
        return serialized ?? String(value);
    } catch {
        return String(value);
    }
}

/** Attach one schema-approved reporting field to a native Playwright test result. */
export async function attachReportingField(
    testInfo: TestInfo,
    field: EvidenceField,
    value: ReportingFieldValue
): Promise<void> {
    await testInfo.attach(`evidence:${field}`, {
        body: toReportingString(value),
        contentType: "text/plain"
    });
}

/** Attach a group of schema-approved reporting fields as one native JSON attachment. */
export async function attachInTestReport(
    testInfo: TestInfo,
    values: ReportingFieldValues
): Promise<void> {
    const stringValues = Object.fromEntries(
        Object.entries(values).map(([field, value]) => [field, toReportingString(value)])
    );

    await testInfo.attach("evidence", {
        body: JSON.stringify(stringValues),
        contentType: "application/json"
    });
}
