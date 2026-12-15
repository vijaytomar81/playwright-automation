import type { RepeatedGroup } from "../types/dataLayer.types";
import type { DataValidationIssue } from "./validation.types";
import { createValidationIssue } from "./validation-rules";

export interface ExecutionMetadata {
    readonly executionFlag: boolean;
    readonly executionCount: number;
}

export interface RuleValidation<T> {
    readonly value?: T;
    readonly issues: readonly DataValidationIssue[];
}

/** Convert Excel execution controls to their typed JSON values. */
export function validateExcelExecutionMetadata(
    flagValue: unknown,
    countValue: unknown,
    location: Pick<DataValidationIssue, "sheetName" | "caseId" | "rowNumber">
): RuleValidation<ExecutionMetadata> {
    const issues: DataValidationIssue[] = [];
    const flag = parseExcelFlag(flagValue);
    const count = parseExcelPositiveInteger(countValue, 1);

    if (flag === undefined) {
        pushCaseWarning(
            issues,
            "DATA_EXECUTION_FLAG_INVALID",
            "Enter Y or N, or leave the field blank.",
            location
        );
    }
    if (count === undefined) {
        pushCaseWarning(
            issues,
            "DATA_EXECUTION_COUNT_INVALID",
            "Enter a positive whole number, or leave the field blank.",
            location
        );
    }

    return issues.length > 0
        ? Object.freeze({ issues: Object.freeze(issues) })
        : Object.freeze({
              value: Object.freeze({ executionFlag: flag ?? true, executionCount: count ?? 1 }),
              issues: Object.freeze([])
          });
}

/** Validate typed execution controls in a generated or reused JSON case. */
export function validateJsonExecutionMetadata(
    flagValue: unknown,
    countValue: unknown,
    location: Pick<DataValidationIssue, "caseId">
): RuleValidation<ExecutionMetadata> {
    const issues: DataValidationIssue[] = [];
    if (typeof flagValue !== "boolean") {
        pushCaseWarning(
            issues,
            "JSON_EXECUTION_FLAG_INVALID",
            "JSON executionFlag must be a boolean.",
            location
        );
    }
    if (typeof countValue !== "number" || !Number.isInteger(countValue) || countValue < 1) {
        pushCaseWarning(
            issues,
            "JSON_EXECUTION_COUNT_INVALID",
            "JSON executionCount must be a positive integer.",
            location
        );
    }

    return issues.length > 0
        ? Object.freeze({ issues: Object.freeze(issues) })
        : Object.freeze({
              value: Object.freeze({
                  executionFlag: flagValue as boolean,
                  executionCount: countValue as number
              }),
              issues: Object.freeze([])
          });
}

/** Validate a repeated-section count against its schema maximum and flag. */
export function validateRepeatedSectionCount(
    countValue: unknown,
    controlFlagValue: unknown,
    group: RepeatedGroup,
    location: Pick<DataValidationIssue, "sheetName" | "caseId" | "rowNumber" | "schemaPath">
): RuleValidation<number> {
    const count = parseExcelNonNegativeInteger(countValue);
    if (count === undefined || count > group.templateCount) {
        const issues: DataValidationIssue[] = [];
        const issue = createValidationIssue("DATA_REPEAT_COUNT_INVALID", {
            message: `The repeated-section count must be between 0 and ${group.templateCount}.`,
            ...location,
            excludesCase: true
        });
        if (issue) {
            issues.push(issue);
            return Object.freeze({ issues: Object.freeze(issues) });
        }
        const safeCount = parseExcelNonNegativeInteger(countValue);
        return Object.freeze({
            value: safeCount === undefined ? 0 : Math.min(safeCount, group.templateCount),
            issues: Object.freeze(issues)
        });
    }

    if (group.controlFlagField && isYes(controlFlagValue) && count < 1) {
        const issues: DataValidationIssue[] = [];
        const issue = createValidationIssue("DATA_ENABLED_REPEAT_SECTION_EMPTY", {
            message: "An enabled repeated section must have a count of at least 1.",
            ...location,
            excludesCase: true
        });
        if (issue) issues.push(issue);
        else return Object.freeze({ value: count, issues: Object.freeze(issues) });
        return Object.freeze({ issues: Object.freeze(issues) });
    }

    return Object.freeze({ value: count, issues: Object.freeze([]) });
}

function parseExcelFlag(value: unknown): boolean | undefined {
    if (value === null || value === undefined || value === "") return true;
    if (typeof value !== "string") return undefined;
    const normalized = value.trim().toUpperCase();
    if (normalized === "Y") return true;
    if (normalized === "N") return false;
    return undefined;
}

function parseExcelPositiveInteger(value: unknown, defaultValue: number): number | undefined {
    if (value === null || value === undefined || value === "") return defaultValue;
    const parsed = parseInteger(value);
    return parsed !== undefined && parsed > 0 ? parsed : undefined;
}

function parseExcelNonNegativeInteger(value: unknown): number | undefined {
    if (value === null || value === undefined || value === "") return 0;
    const parsed = parseInteger(value);
    return parsed !== undefined && parsed >= 0 ? parsed : undefined;
}

function parseInteger(value: unknown): number | undefined {
    if (typeof value === "number") return Number.isInteger(value) ? value : undefined;
    if (typeof value !== "string" || !/^\d+$/.test(value.trim())) return undefined;
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) ? parsed : undefined;
}

function isYes(value: unknown): boolean {
    return typeof value === "string" && value.trim().toUpperCase() === "Y";
}

function pushCaseWarning(
    issues: DataValidationIssue[],
    code:
        | "DATA_EXECUTION_FLAG_INVALID"
        | "DATA_EXECUTION_COUNT_INVALID"
        | "JSON_EXECUTION_FLAG_INVALID"
        | "JSON_EXECUTION_COUNT_INVALID"
        | "DATA_REPEAT_COUNT_INVALID"
        | "DATA_ENABLED_REPEAT_SECTION_EMPTY",
    message: string,
    location: Pick<DataValidationIssue, "sheetName" | "caseId" | "rowNumber" | "schemaPath">
): void {
    const issue = createValidationIssue(code, {
        message,
        ...location,
        excludesCase: true
    });
    if (issue) issues.push(issue);
}
