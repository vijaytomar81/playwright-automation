import type { DataContext } from "../types/generated-data.types";
import type { DataValidationIssue } from "./validation.types";
import { recordValidationIssue } from "./validation-rules";

export function validateContext(
    actual: unknown,
    expected: DataContext,
    issues: DataValidationIssue[]
): void {
    if (!isRecord(actual)) {
        recordValidationIssue(issues, "JSON_CONTEXT_INVALID", {
            message: "The JSON context must be an object."
        });
        return;
    }
    for (const key of ["business", "brand", "product"] as const) {
        if (typeof actual[key] !== "string" || actual[key] !== expected[key]) {
            recordValidationIssue(issues, "JSON_CONTEXT_MISMATCH", {
                message: `The JSON ${key} does not match the execution context.`
            });
        }
    }
}

export function validateTestMetadata(
    actual: unknown,
    caseId: string,
    issues: DataValidationIssue[]
): void {
    if (!isRecord(actual)) {
        recordValidationIssue(issues, "JSON_TEST_METADATA_INVALID", {
            message: "Each case needs a generated testMetaData object.",
            caseId,
            excludesCase: true
        });
        return;
    }
    const stringFields = ["workbookPath", "worksheetName", "columnLetter", "CaseId"] as const;
    const invalidString = stringFields.some(
        (field) => typeof actual[field] !== "string" || !actual[field].trim()
    );
    if (
        invalidString ||
        (typeof actual.columnLetter === "string" && !/^[A-Z]{1,3}$/.test(actual.columnLetter))
    ) {
        recordValidationIssue(issues, "JSON_TEST_METADATA_INVALID", {
            message:
                "testMetaData requires a workbook path, worksheet, valid Excel column letter and source CaseId.",
            caseId,
            excludesCase: true
        });
    }
}

export function normalizePath(value: string): string {
    return value.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
}

export function matchesType(value: unknown, type: "string" | "boolean" | "integer"): boolean {
    if (type === "string") return typeof value === "string";
    if (type === "boolean") return typeof value === "boolean";
    return typeof value === "number" && Number.isInteger(value);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
