import { readFile, writeFile } from "node:fs/promises";

import { FrameworkError } from "./framework-error";
import { formatConsoleDiagnostic } from "./console-diagnostics";

import type { FrameworkErrorCategory, FrameworkErrorDetails } from "./framework-error";

/**
 * Serializable framework error record.
 *
 * Native assertion failures and mutable runtime
 * evidence remain outside this contract.
 */
export interface FrameworkErrorRecord {
    readonly runId: string;
    readonly createdAt: string;
    readonly severity?: "warning";
    readonly category: FrameworkErrorCategory;
    readonly code: string;
    readonly message: string;
    readonly details: FrameworkErrorDetails;
}

/**
 * Resolved destination supplied by the calling component.
 *
 * Artifact path ownership remains outside the error layer.
 */
export interface ErrorReportDestinations {
    readonly json: string;
}

/**
 * Convert a structured framework error into an immutable
 * runtime diagnostic record.
 *
 * Native causes and stack traces are not serialized.
 */
export function createErrorRecord(error: FrameworkError, runId: string): FrameworkErrorRecord {
    return Object.freeze({
        runId,
        createdAt: new Date().toISOString(),
        category: error.category,
        code: error.code,
        message: error.message,
        details: Object.freeze({
            ...error.details
        })
    });
}

/** Convert a non-fatal framework condition into a structured warning record. */
export function createWarningRecord(warning: FrameworkError, runId: string): FrameworkErrorRecord {
    return Object.freeze({ ...createErrorRecord(warning, runId), severity: "warning" });
}

/**
 * Format a structured error for console output.
 *
 * JSON encoding prevents embedded line breaks from
 * creating misleading additional diagnostic entries.
 */
function formatErrorRecord(record: FrameworkErrorRecord): string {
    return JSON.stringify(record);
}

/**
 * Report a structured framework diagnostic to stderr.
 */
export function reportErrorToConsole(record: FrameworkErrorRecord): void {
    console.error(
        formatConsoleDiagnostic(`[FrameworkError] ${formatErrorRecord(record)}`, "error", {
            stream: process.stderr
        })
    );
}

/** Report a non-fatal framework diagnostic to stderr as a warning. */
export function reportWarningToConsole(record: FrameworkErrorRecord): void {
    console.warn(
        formatConsoleDiagnostic(`[FrameworkWarning] ${formatErrorRecord(record)}`, "warning", {
            stream: process.stderr
        })
    );
}

/**
 * Determine whether a filesystem error represents
 * a missing file.
 */
function isMissingFileError(error: unknown): boolean {
    return error instanceof Error && "code" in error && error.code === "ENOENT";
}

/**
 * Read previously persisted framework error records.
 *
 * Existing malformed artifacts must not be silently
 * overwritten or discarded.
 */
async function readExistingRecords(filePath: string): Promise<readonly unknown[]> {
    let content: string;

    try {
        content = await readFile(filePath, "utf8");
    } catch (cause) {
        if (isMissingFileError(cause)) {
            return [];
        }

        throw cause;
    }

    const parsed: unknown = JSON.parse(content);

    if (!Array.isArray(parsed)) {
        throw new FrameworkError({
            category: "reporting",
            code: "INVALID_FRAMEWORK_ERROR_ARTIFACT",
            message: "The existing framework error artifact is invalid."
        });
    }

    return parsed as readonly unknown[];
}

/**
 * Persist a framework error in the run-specific
 * JSON artifact.
 *
 * The calling lifecycle component must ensure that
 * the run directory exists and writes are serialized.
 */
export async function persistErrorRecord(
    record: FrameworkErrorRecord,
    destinations: ErrorReportDestinations
): Promise<void> {
    try {
        const existing = await readExistingRecords(destinations.json);

        const records = [...existing, record];

        await writeFile(destinations.json, `${JSON.stringify(records, null, 2)}\n`, "utf8");
    } catch (cause) {
        throw new FrameworkError({
            category: "reporting",
            code: "FRAMEWORK_ERROR_PERSISTENCE_FAILED",
            message: "Unable to persist framework error diagnostics.",
            details: {
                runId: record.runId,
                originalErrorCode: record.code
            },
            cause
        });
    }
}
