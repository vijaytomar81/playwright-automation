import { randomUUID } from "node:crypto";
import { copyFile, cp, lstat, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { reportingConfig } from "@config/execution/reporting.config";
import { resolveProjectDestination } from "@framework/execution/artifacts/artifact-paths";
import { FrameworkError } from "@framework/execution/errors/framework-error";
import type { RunContext } from "@framework/execution/context/context.types";

const LOCK_DIRECTORY = ".report-publish.lock";
const LOCK_TIMEOUT_MS = 60_000;

/** Copy this run's completed reports to the configured project-root locations. */
export async function publishDefaultReports(options: {
    readonly projectRoot: string;
    readonly context: RunContext;
    readonly includeAllure: boolean;
}): Promise<void> {
    const lockPath = path.join(options.projectRoot, LOCK_DIRECTORY);
    const release = await acquireLock(lockPath, options.context.identity.runId);
    try {
        await replaceFile(
            options.context.artifacts.nativeJson,
            resolveProjectDestination(
                options.projectRoot,
                reportingConfig.destinations.json.path,
                "rootJsonReport"
            ),
            options.context.identity.runId
        );
        await replaceFile(
            options.context.artifacts.nativeJunit,
            resolveProjectDestination(
                options.projectRoot,
                reportingConfig.destinations.junit.path,
                "rootJunitReport"
            ),
            options.context.identity.runId
        );
        await replaceDirectory(
            options.context.artifacts.playwrightReport,
            resolveProjectDestination(
                options.projectRoot,
                reportingConfig.destinations.html.path,
                "rootPlaywrightReport"
            ),
            options.context.identity.runId
        );
        if (options.includeAllure) {
            await replaceDirectory(
                options.context.artifacts.allureReport,
                resolveProjectDestination(
                    options.projectRoot,
                    reportingConfig.destinations.allureReport.path,
                    "rootAllureReport"
                ),
                options.context.identity.runId
            );
        }
    } finally {
        await release();
    }
}

async function acquireLock(lockPath: string, runId: string): Promise<() => Promise<void>> {
    const started = Date.now();
    while (Date.now() - started < LOCK_TIMEOUT_MS) {
        try {
            await mkdir(lockPath);
            await writeFile(
                path.join(lockPath, "owner.json"),
                JSON.stringify({ pid: process.pid, runId, createdAt: Date.now() }),
                { flag: "wx" }
            );
            return async () => rm(lockPath, { recursive: true, force: true });
        } catch (cause) {
            if (!(cause instanceof Error && "code" in cause && cause.code === "EEXIST")) {
                await rm(lockPath, { recursive: true, force: true }).catch(() => undefined);
                throw cause;
            }
            await removeStaleLock(lockPath);
            await new Promise((resolve) => setTimeout(resolve, 100));
        }
    }
    throw new FrameworkError({
        category: "reporting",
        code: "REPORT_PUBLISH_LOCK_TIMEOUT",
        message: "Timed out waiting to publish reports to the shared project-root locations."
    });
}

async function removeStaleLock(lockPath: string): Promise<void> {
    try {
        const ownerPath = path.join(lockPath, "owner.json");
        const ownerStats = await lstat(ownerPath);
        if (ownerStats.isSymbolicLink() || !ownerStats.isFile()) return;
        const owner: unknown = JSON.parse(await readFile(ownerPath, "utf8"));
        if (!isLockOwner(owner)) return;
        try {
            process.kill(owner.pid, 0);
            return;
        } catch (cause) {
            if (!(cause instanceof Error && "code" in cause && cause.code === "ESRCH")) return;
        }
        const stalePath = `${lockPath}.stale-${randomUUID()}`;
        await rename(lockPath, stalePath);
        await rm(stalePath, { recursive: true, force: true });
    } catch (cause) {
        if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") return;
        throw cause;
    }
}

function isLockOwner(value: unknown): value is { readonly pid: number } {
    return (
        typeof value === "object" &&
        value !== null &&
        "pid" in value &&
        typeof value.pid === "number" &&
        Number.isSafeInteger(value.pid) &&
        value.pid > 0
    );
}

async function replaceFile(source: string, destination: string, runId: string): Promise<void> {
    await validateSource(source, false);
    const temporary = `${destination}.${runId}.tmp`;
    await copyFile(source, temporary);
    try {
        await rename(temporary, destination);
    } catch (cause) {
        await rm(temporary, { force: true });
        throw cause;
    }
}

async function replaceDirectory(source: string, destination: string, runId: string): Promise<void> {
    await validateSource(source, true);
    const temporary = `${destination}.${runId}.tmp`;
    const backup = `${destination}.${runId}.previous`;
    await rm(temporary, { recursive: true, force: true });
    await rm(backup, { recursive: true, force: true });
    await cp(source, temporary, { recursive: true, force: false, errorOnExist: true });
    let movedPrevious = false;
    try {
        try {
            const destinationStats = await lstat(destination);
            if (destinationStats.isSymbolicLink() || !destinationStats.isDirectory()) {
                throw new FrameworkError({
                    category: "reporting",
                    code: "INVALID_ROOT_REPORT_DESTINATION",
                    message: "The project-root report destination must be a physical directory."
                });
            }
            await rename(destination, backup);
            movedPrevious = true;
        } catch (cause) {
            if (!(cause instanceof Error && "code" in cause && cause.code === "ENOENT"))
                throw cause;
        }
        await rename(temporary, destination);
        if (movedPrevious) await rm(backup, { recursive: true, force: true });
    } catch (cause) {
        await rm(temporary, { recursive: true, force: true });
        if (movedPrevious) {
            await rm(destination, { recursive: true, force: true });
            await rename(backup, destination).catch(() => undefined);
        }
        throw cause;
    }
}

async function validateSource(source: string, directory: boolean): Promise<void> {
    const stats = await lstat(source);
    if (stats.isSymbolicLink() || (directory ? !stats.isDirectory() : !stats.isFile())) {
        throw new FrameworkError({
            category: "reporting",
            code: "INVALID_RUN_REPORT_SOURCE",
            message: "A report selected for project-root publishing has an invalid filesystem type."
        });
    }
}
