import { constants } from "node:fs";
import { copyFile, lstat, mkdir, realpath, stat, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

import { FrameworkError } from "@framework/execution/errors/framework-error";

import type { ExecutionRecord, NativeAttachment } from "@reporting/ingestion/native-results";

export interface ScreenshotCollectionOptions {
    /** Existing run directory containing the future workbook. */
    readonly runDirectory: string;
    /** Original Playwright output directory referenced by results.json. */
    readonly nativeArtifactsRoot: string;
    /** Preserved copy of the native output directory, when available. */
    readonly preservedArtifactsRoot?: string;
    /** Portable absolute path budget, including the filename. */
    readonly maxPathLength?: number;
}

export interface CollectedScreenshot {
    readonly retry: number;
    readonly relativePath: string;
}

export interface RecordScreenshots {
    readonly nativeId: string;
    readonly project: string;
    readonly screenshots: readonly CollectedScreenshot[];
    /** Link for the last failed attempt, when eligible and successfully copied. */
    readonly link?: string;
}

export interface ScreenshotCollection {
    /** Matches the input record order, including records without screenshots. */
    readonly records: readonly RecordScreenshots[];
    readonly warnings: readonly {
        readonly nativeId: string;
        readonly retry: number;
        readonly code: string;
    }[];
}

const extensions: Readonly<Record<string, string>> = Object.freeze({
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/webp": ".webp"
});

function containedRelative(root: string, file: string): string | undefined {
    const relative = path.relative(root, file);
    return relative &&
        relative !== ".." &&
        !relative.startsWith(".." + path.sep) &&
        !path.isAbsolute(relative)
        ? relative
        : undefined;
}

function isExists(cause: unknown): boolean {
    return cause instanceof Error && "code" in cause && cause.code === "EEXIST";
}

function invalidDestination(cause?: unknown): never {
    throw new FrameworkError({
        category: "reporting",
        code: "INVALID_SCREENSHOT_DESTINATION",
        message: "The run screenshot directory could not be prepared safely.",
        cause
    });
}

async function prepareDestination(runDirectory: string): Promise<string> {
    try {
        if (!path.isAbsolute(runDirectory)) invalidDestination();
        const run = await realpath(runDirectory);
        if (!(await stat(run)).isDirectory()) invalidDestination();
        const directory = path.join(run, "screenshots");
        try {
            await mkdir(directory);
        } catch (cause) {
            if (!isExists(cause)) throw cause;
        }
        const entry = await lstat(directory);
        if (
            entry.isSymbolicLink() ||
            !entry.isDirectory() ||
            (await realpath(directory)) !== directory
        ) {
            invalidDestination();
        }
        return directory;
    } catch (cause) {
        if (cause instanceof FrameworkError) throw cause;
        invalidDestination(cause);
    }
}

async function sourceFile(
    attachment: NativeAttachment,
    originalRoot: string,
    physicalOriginalRoot: string,
    physicalSourceRoot: string
): Promise<string | undefined> {
    if (!attachment.path) return undefined;
    const absolute = path.resolve(originalRoot, attachment.path);
    const relative =
        containedRelative(originalRoot, absolute) ??
        containedRelative(physicalOriginalRoot, absolute);
    if (!relative) return undefined;
    const physicalFile = await realpath(path.join(physicalSourceRoot, relative));
    if (!containedRelative(physicalSourceRoot, physicalFile)) return undefined;
    return (await stat(physicalFile)).isFile() ? physicalFile : undefined;
}

/**
 * Copy native screenshots without altering native artifacts. Filenames are
 * compact and collision-safe. Links use workbook-relative forward slashes.
 */
export async function collectScreenshots(
    records: readonly ExecutionRecord[],
    options: ScreenshotCollectionOptions
): Promise<ScreenshotCollection> {
    const maxLength = options.maxPathLength ?? 240;
    if (!Number.isSafeInteger(maxLength) || maxLength < 1) invalidDestination();
    const directory = await prepareDestination(options.runDirectory);
    const run = path.dirname(directory);
    const originalRoot = path.resolve(options.nativeArtifactsRoot);
    let physicalOriginalRoot: string;
    let physicalSourceRoot: string | undefined;
    try {
        physicalOriginalRoot = await realpath(originalRoot);
    } catch {
        physicalOriginalRoot = originalRoot;
    }
    try {
        physicalSourceRoot = await realpath(options.preservedArtifactsRoot ?? originalRoot);
    } catch {
        physicalSourceRoot = undefined;
    }

    const warnings: { nativeId: string; retry: number; code: string }[] = [];
    const output: RecordScreenshots[] = [];
    for (const record of records) {
        const screenshots: CollectedScreenshot[] = [];
        const failedAttempt = [...record.attempts]
            .reverse()
            .find(({ status }) => ["failed", "timedOut", "interrupted"].includes(status));
        const eligible =
            failedAttempt &&
            (record.status === "failed" ||
                failedAttempt.retry < (record.attempts.at(-1)?.retry ?? 0));
        let link: string | undefined;
        for (const attempt of record.attempts) {
            for (const [index, attachment] of attempt.attachments.entries()) {
                const extension = extensions[attachment.contentType.toLowerCase()];
                if (attachment.name !== "screenshot" || !extension) continue;
                try {
                    const source = physicalSourceRoot
                        ? await sourceFile(
                              attachment,
                              originalRoot,
                              physicalOriginalRoot,
                              physicalSourceRoot
                          )
                        : undefined;
                    if (!source && !attachment.body) {
                        warnings.push({
                            nativeId: record.nativeId,
                            retry: attempt.retry,
                            code: "SCREENSHOT_UNAVAILABLE"
                        });
                        continue;
                    }
                    // Do not fall back to inline data for a rejected filesystem path.
                    if (attachment.path && !source) {
                        warnings.push({
                            nativeId: record.nativeId,
                            retry: attempt.retry,
                            code: "SCREENSHOT_UNAVAILABLE"
                        });
                        continue;
                    }
                    const digest = createHash("sha256")
                        .update(
                            JSON.stringify([record.nativeId, record.project, attempt.retry, index])
                        )
                        .digest("hex")
                        .slice(0, 12);
                    let copied: string | undefined;
                    for (let conflict = 0; conflict < 10000; conflict++) {
                        const suffix = conflict ? `-${conflict}` : "";
                        let name = `s-${digest}${suffix}${extension}`;
                        if (path.join(directory, name).length > maxLength)
                            name = `s${suffix}${extension}`;
                        const destination = path.join(directory, name);
                        if (destination.length > maxLength) break;
                        try {
                            if (source)
                                await copyFile(source, destination, constants.COPYFILE_EXCL);
                            else
                                await writeFile(
                                    destination,
                                    Buffer.from(attachment.body ?? "", "base64"),
                                    { flag: "wx" }
                                );
                            copied = path.relative(run, destination).split(path.sep).join("/");
                            break;
                        } catch (cause) {
                            if (!isExists(cause)) throw cause;
                        }
                    }
                    if (!copied) {
                        warnings.push({
                            nativeId: record.nativeId,
                            retry: attempt.retry,
                            code: "SCREENSHOT_PATH_BUDGET_EXCEEDED"
                        });
                        continue;
                    }
                    screenshots.push({ retry: attempt.retry, relativePath: copied });
                    if (eligible && attempt === failedAttempt && link === undefined) link = copied;
                } catch {
                    warnings.push({
                        nativeId: record.nativeId,
                        retry: attempt.retry,
                        code: "SCREENSHOT_COPY_FAILED"
                    });
                }
            }
        }
        output.push({
            nativeId: record.nativeId,
            project: record.project,
            screenshots,
            ...(link ? { link } : {})
        });
    }
    return { records: output, warnings };
}
