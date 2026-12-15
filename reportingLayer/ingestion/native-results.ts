import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";

import { FrameworkError } from "@framework/execution/errors/framework-error";
import { evidenceFields } from "@reporting/schema/evidence.schema";

export type ExecutionStatus = "passed" | "failed" | "skipped";

export interface NativeAttachment {
    readonly name: string;
    readonly contentType: string;
    readonly path?: string;
    readonly body?: string;
}

export interface EvidenceAttempt {
    readonly retry: number;
    readonly status: string;
    readonly duration: number;
    readonly startedAt: string;
    readonly attachments: readonly NativeAttachment[];
}

export interface ExecutionRecord {
    readonly nativeId: string;
    readonly title: string;
    readonly file: string;
    readonly project: string;
    readonly status: ExecutionStatus;
    readonly values: Readonly<Record<string, unknown>>;
    readonly attempts: readonly EvidenceAttempt[];
}

export interface MissingReportingField {
    readonly field: string;
    readonly value: unknown;
    readonly affectedTests: readonly string[];
    readonly occurrences: number;
}

export interface IngestedExecution {
    readonly records: readonly ExecutionRecord[];
    readonly presentFields: readonly string[];
    readonly missingFields: readonly MissingReportingField[];
    readonly globalErrors: readonly string[];
    readonly warnings: readonly string[];
    readonly startedAt?: string;
    readonly duration?: number;
}

type JsonObject = Record<string, unknown>;

function object(value: unknown): JsonObject | undefined {
    return value !== null && typeof value === "object" && !Array.isArray(value)
        ? (value as JsonObject)
        : undefined;
}

function invalidReport(cause?: unknown): never {
    throw new FrameworkError({
        category: "reporting",
        code: "INVALID_NATIVE_RESULTS",
        message: "The native Playwright results could not be read or have an invalid structure.",
        cause
    });
}

function array(value: unknown): readonly unknown[] {
    if (!Array.isArray(value)) invalidReport();
    return value;
}

function requiredObject(value: unknown): JsonObject {
    return object(value) ?? invalidReport();
}

function string(value: unknown): string {
    if (typeof value !== "string") invalidReport();
    return value;
}

function number(value: unknown): number {
    if (typeof value !== "number" || !Number.isFinite(value)) invalidReport();
    return value;
}

function errorMessage(value: unknown): string | undefined {
    const error = object(value);
    if (!error) return undefined;
    if (typeof error.message === "string") return error.message;
    if (typeof error.stack === "string") return error.stack;
    if (typeof error.value === "string") return error.value;
    return undefined;
}

function attachment(value: unknown): NativeAttachment {
    const entry = requiredObject(value);
    return {
        name: string(entry.name),
        contentType: string(entry.contentType),
        ...(typeof entry.path === "string" ? { path: entry.path } : {}),
        ...(typeof entry.body === "string" ? { body: entry.body } : {})
    };
}

function finalStatus(test: JsonObject, results: readonly JsonObject[]): ExecutionStatus {
    const last = results.at(-1);
    if (test.status === "skipped" || !last || last.status === "skipped") return "skipped";
    // Playwright's outcome accounts for expected failures and retries.
    if (test.status === "expected" || test.status === "flaky") return "passed";
    return "failed";
}

/**
 * Read Playwright's JSON reporter format. Inline reporting attachments use
 * `evidence:<field>` or a JSON object named `evidence`. Known field names may
 * also be used as attachment names. Other attachments remain native artifacts.
 */
export function parseNativeResults(input: unknown): IngestedExecution {
    const report = requiredObject(input);
    const knownFields = new Set<string>(evidenceFields.map(({ field }) => field));
    const present = new Set<string>();
    const records: ExecutionRecord[] = [];
    const warnings: string[] = [];
    const missing: { field: string; value: unknown; tests: Set<string>; count: number }[] = [];

    function visitSuite(value: unknown): void {
        const suite = requiredObject(value);
        for (const rawSpec of array(suite.specs)) {
            const spec = requiredObject(rawSpec);
            const nativeId = string(spec.id);
            const title = string(spec.title);
            const file = string(spec.file);
            for (const rawTest of array(spec.tests)) {
                const test = requiredObject(rawTest);
                const project = string(test.projectName);
                const results = array(test.results).map(requiredObject);
                const status = finalStatus(test, results);
                const values: Record<string, unknown> = Object.create(null) as Record<
                    string,
                    unknown
                >;
                const attempts: EvidenceAttempt[] = [];

                function put(field: string, value: unknown): void {
                    if (knownFields.has(field)) {
                        present.add(field);
                        values[field] = value;
                    } else {
                        // Compare JSON values without conflating different values for a field.
                        const entry = missing.find(
                            (item) =>
                                item.field === field &&
                                JSON.stringify(item.value) === JSON.stringify(value)
                        );
                        if (entry) {
                            entry.tests.add(nativeId);
                            entry.count++;
                        } else {
                            missing.push({ field, value, tests: new Set([nativeId]), count: 1 });
                        }
                    }
                }

                put("testName", title);
                put("status", status);
                for (const result of results) {
                    const retry = number(result.retry);
                    const duration = number(result.duration);
                    const startedAt = string(result.startTime);
                    const attachments = array(result.attachments).map(attachment);
                    attempts.push({
                        retry,
                        duration,
                        startedAt,
                        status: string(result.status),
                        attachments
                    });
                    put("retry", retry);
                    if (knownFields.has("retryCount")) put("retryCount", retry);
                    put("duration", duration);
                    put("startTime", startedAt);
                    const startMilliseconds = Date.parse(startedAt);
                    const end = new Date(startMilliseconds + duration);
                    if (Number.isFinite(end.getTime())) put("endTime", end.toISOString());
                    if (typeof result.workerIndex === "number") put("workerId", result.workerIndex);
                    const message = errorMessage(result.error);
                    if (message !== undefined) {
                        put("error", message);
                        if (knownFields.has("failureReason")) put("failureReason", message);
                    }
                    for (const item of attachments) {
                        if (item.name === "screenshot" && item.contentType.startsWith("image/"))
                            continue;
                        const field = item.name.startsWith("evidence:")
                            ? item.name.slice(9)
                            : item.name;
                        if (
                            item.name !== "evidence" &&
                            !item.name.startsWith("evidence:") &&
                            !knownFields.has(field)
                        )
                            continue;
                        if (item.body === undefined) {
                            warnings.push(
                                `Reporting attachment has no inline body: ${nativeId} / ${item.name}`
                            );
                            continue;
                        }
                        try {
                            const decoded = Buffer.from(item.body, "base64").toString("utf8");
                            const parsed: unknown = item.contentType.includes("json")
                                ? JSON.parse(decoded)
                                : decoded;
                            if (item.name === "evidence") {
                                const entries = object(parsed);
                                if (!entries) throw new Error("Expected an object");
                                for (const [key, entry] of Object.entries(entries)) put(key, entry);
                            } else if (field) {
                                put(field, parsed);
                            }
                        } catch {
                            warnings.push(
                                `Invalid reporting attachment: ${nativeId} / ${item.name}`
                            );
                        }
                    }
                }
                // Native outcomes remain authoritative over attached values.
                values.status = status;
                // A later passing attempt must not retain an earlier failure reason.
                const last = results.at(-1);
                if (last && errorMessage(last.error) === undefined) {
                    delete values.error;
                    delete values.failureReason;
                }
                const failedAttempt = [...attempts]
                    .reverse()
                    .find((attempt) =>
                        ["failed", "timedOut", "interrupted"].includes(attempt.status)
                    );
                if (
                    failedAttempt &&
                    (status === "failed" || failedAttempt.retry < (attempts.at(-1)?.retry ?? 0))
                ) {
                    const screenshot = failedAttempt.attachments.find(
                        (item) =>
                            item.name === "screenshot" &&
                            item.contentType.startsWith("image/") &&
                            (item.path || item.body)
                    );
                    if (screenshot && knownFields.has("screenshot")) {
                        present.add("screenshot");
                        values.screenshot = screenshot.path ?? {
                            contentType: screenshot.contentType
                        };
                    }
                }
                records.push({
                    nativeId,
                    title,
                    file,
                    project,
                    status,
                    values: Object.freeze(values),
                    attempts
                });
            }
        }
        if (suite.suites !== undefined) for (const child of array(suite.suites)) visitSuite(child);
    }

    for (const suite of array(report.suites)) visitSuite(suite);
    const stats = object(report.stats);
    return {
        records,
        presentFields: evidenceFields
            .filter(({ field }) => present.has(field))
            .map(({ field }) => field),
        missingFields: missing.map(({ field, value, tests, count }) => ({
            field,
            value,
            affectedTests: [...tests],
            occurrences: count
        })),
        globalErrors: array(report.errors)
            .map(errorMessage)
            .filter((message): message is string => message !== undefined),
        warnings,
        ...(typeof stats?.startTime === "string" ? { startedAt: stats.startTime } : {}),
        ...(typeof stats?.duration === "number" ? { duration: stats.duration } : {})
    };
}

export interface NativeResultsReadOptions {
    /** Physical directory containing the native test artifacts, when file attachments are used. */
    readonly attachmentRoot?: string;
    /** Original output directory if attachmentRoot is a preserved copy. */
    readonly nativeArtifactsRoot?: string;
}

/**
 * Load reporting attachments stored as files. Only text or JSON attachments
 * inside the caller-supplied artifact directory are read.
 */
async function loadFileAttachments(
    input: unknown,
    root: string,
    originalRoot = root
): Promise<void> {
    let physicalRoot: string;
    try {
        physicalRoot = await realpath(root);
    } catch (cause) {
        if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") return;
        throw cause;
    }
    const knownFields = new Set<string>(evidenceFields.map(({ field }) => field));

    async function visitSuite(value: unknown): Promise<void> {
        const suite = requiredObject(value);
        for (const rawSpec of array(suite.specs)) {
            const spec = requiredObject(rawSpec);
            for (const rawTest of array(spec.tests)) {
                const test = requiredObject(rawTest);
                for (const rawResult of array(test.results)) {
                    const result = requiredObject(rawResult);
                    for (const rawAttachment of array(result.attachments)) {
                        const item = requiredObject(rawAttachment);
                        if (
                            typeof item.path !== "string" ||
                            typeof item.name !== "string" ||
                            typeof item.contentType !== "string" ||
                            item.body !== undefined ||
                            !(
                                item.contentType.startsWith("text/") ||
                                item.contentType.includes("json")
                            ) ||
                            !(
                                item.name === "evidence" ||
                                item.name.startsWith("evidence:") ||
                                knownFields.has(item.name)
                            )
                        )
                            continue;
                        try {
                            const original = path.resolve(originalRoot);
                            const reported = path.resolve(original, item.path);
                            const relativeSource = path.relative(original, reported);
                            if (
                                relativeSource === ".." ||
                                relativeSource.startsWith(".." + path.sep) ||
                                path.isAbsolute(relativeSource)
                            )
                                continue;
                            const file = await realpath(path.join(physicalRoot, relativeSource));
                            const relative = path.relative(physicalRoot, file);
                            if (
                                relative === ".." ||
                                relative.startsWith(".." + path.sep) ||
                                path.isAbsolute(relative)
                            )
                                continue;
                            const info = await stat(file);
                            if (!info.isFile() || info.size > 1024 * 1024) continue;
                            item.body = (await readFile(file)).toString("base64");
                        } catch {
                            // The parser reports an unavailable reporting attachment.
                        }
                    }
                }
            }
        }
        if (suite.suites !== undefined)
            for (const child of array(suite.suites)) await visitSuite(child);
    }

    for (const suite of array(requiredObject(input).suites)) await visitSuite(suite);
}

/** Read the explicit run's native JSON artifact without changing it. */
export async function readNativeResults(
    filePath: string,
    options: NativeResultsReadOptions = {}
): Promise<IngestedExecution> {
    let parsed: unknown;
    try {
        parsed = JSON.parse(await readFile(filePath, "utf8")) as unknown;
        if (options.attachmentRoot)
            await loadFileAttachments(parsed, options.attachmentRoot, options.nativeArtifactsRoot);
    } catch (cause) {
        invalidReport(cause);
    }
    return parseNativeResults(parsed);
}
