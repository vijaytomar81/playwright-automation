import { readFile } from "node:fs/promises";

import { FrameworkError } from "@framework/execution/errors/framework-error";

import type { DataDiagnosticsReport } from "@data/utils/data-diagnostics-output";
import type { FrameworkErrorRecord } from "@framework/execution/errors/error-reporter";

function isObject(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function readJson(filePath: string): Promise<unknown> {
    try {
        return JSON.parse(await readFile(filePath, "utf8")) as unknown;
    } catch (cause) {
        throw new FrameworkError({
            category: "reporting",
            code: "INVALID_EXECUTION_DIAGNOSTICS",
            message: "The execution diagnostics artifact could not be read.",
            cause
        });
    }
}

function invalidDiagnostics(): never {
    throw new FrameworkError({
        category: "reporting",
        code: "INVALID_EXECUTION_DIAGNOSTICS",
        message: "The execution diagnostics artifact has an invalid structure."
    });
}

/**
 * Read the preparation report explicitly associated with this execution.
 * Standalone generation reports are excluded.
 */
export async function readPreparationDiagnostics(filePath: string): Promise<DataDiagnosticsReport> {
    const report = await readJson(filePath);
    if (
        !isObject(report) ||
        report.version !== 1 ||
        report.operation !== "preparation" ||
        !["completed", "completed_with_warnings", "failed"].includes(String(report.status)) ||
        typeof report.createdAt !== "string" ||
        !isObject(report.selection) ||
        !isObject(report.summary) ||
        !isObject(report.diagnostics) ||
        !Array.isArray(report.diagnostics.errors) ||
        !Array.isArray(report.diagnostics.warnings)
    ) {
        invalidDiagnostics();
    }
    return report as unknown as DataDiagnosticsReport;
}

/** Read only records belonging to the current run. */
export async function readFrameworkDiagnostics(
    filePath: string,
    runId: string
): Promise<readonly FrameworkErrorRecord[]> {
    const records = await readJson(filePath);
    if (
        !Array.isArray(records) ||
        records.some(
            (record: unknown) =>
                !isObject(record) ||
                typeof record.runId !== "string" ||
                typeof record.timestamp !== "string" ||
                typeof record.category !== "string" ||
                typeof record.code !== "string" ||
                typeof record.message !== "string" ||
                !isObject(record.details)
        )
    ) {
        invalidDiagnostics();
    }
    return (records as FrameworkErrorRecord[]).filter((record) => record.runId === runId);
}

/**
 * Resolve the diagnostic path carried by an execution preparation failure.
 * Other errors, including standalone generation failures, are ignored.
 */
export async function readPreparationFailureDiagnostics(
    cause: unknown
): Promise<DataDiagnosticsReport | undefined> {
    if (
        !(cause instanceof FrameworkError) ||
        cause.code !== "DATA_PREPARATION_FAILED" ||
        typeof cause.details.diagnosticsPath !== "string"
    ) {
        return undefined;
    }
    return readPreparationDiagnostics(cause.details.diagnosticsPath);
}
