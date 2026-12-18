import { lstatSync, readFileSync, readdirSync, rmSync, unlinkSync } from "node:fs";
import path from "node:path";

import { reportingConfig } from "@config/execution/reporting.config";
import { resolveProjectDestination } from "../artifacts/artifact-paths";

/** Remove expired, timestamped execution directories while preserving the active run. */
export function removeExpiredRunDirectories(
    reportsRoot: string,
    currentRunDirectory: string,
    now = Date.now()
): void {
    const retentionDays = reportingConfig.retentionDays ?? 30;
    if (!Number.isSafeInteger(retentionDays) || retentionDays < 1) return;
    const cutoff = now - retentionDays * 24 * 60 * 60 * 1000;
    try {
        const rootStats = lstatSync(reportsRoot);
        if (rootStats.isSymbolicLink() || !rootStats.isDirectory()) return;
    } catch {
        return;
    }

    let names: string[];
    try {
        names = readdirSync(reportsRoot);
    } catch {
        return;
    }

    const activeRunDirectory = path.resolve(currentRunDirectory);
    const lastRunStateDirectory = findLatestLastRunStateDirectory(reportsRoot);
    for (const name of names) {
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]*_\d{8}_\d{6}_\d{3}(?:_\d{3})?$/.test(name)) continue;
        const runDirectory = path.resolve(reportsRoot, name);
        if (
            path.dirname(runDirectory) !== path.resolve(reportsRoot) ||
            runDirectory === activeRunDirectory ||
            runDirectory === lastRunStateDirectory ||
            hasLiveRunMarker(runDirectory)
        )
            continue;

        try {
            const runStats = lstatSync(runDirectory);
            const createdAt = runStats.birthtimeMs || runStats.mtimeMs;
            if (!runStats.isDirectory() || runStats.isSymbolicLink() || createdAt >= cutoff)
                continue;
            rmSync(runDirectory, { recursive: true });
        } catch {
            // Cleanup is best-effort; report retention must not prevent a test run.
        }
    }
}

/** Remove expired configured directory destinations as complete trees. */
export function removeExpiredFolderDestinations(
    projectRoot: string,
    reportsRoot: string,
    currentRunDirectory: string,
    now = Date.now()
): void {
    const retentionDays = reportingConfig.retentionDays ?? 30;
    if (!Number.isSafeInteger(retentionDays) || retentionDays < 1) return;
    const cutoff = now - retentionDays * 24 * 60 * 60 * 1000;
    const configuredNames = Object.values(reportingConfig.destinations)
        .filter((destination) => destination.type === "directory")
        .map(({ path: destinationPath }) => destinationPath);
    const activeRunPath = path.resolve(currentRunDirectory);
    const lastRunStateDirectory = findLatestLastRunStateDirectory(reportsRoot);

    let runNames: string[];
    try {
        runNames = readdirSync(reportsRoot);
    } catch {
        return;
    }

    for (const runName of runNames) {
        const runDirectory = path.resolve(reportsRoot, runName);
        if (
            !/^[A-Za-z0-9][A-Za-z0-9._-]*_\d{8}_\d{6}_\d{3}(?:_\d{3})?$/.test(runName) ||
            runDirectory === activeRunPath ||
            runDirectory === lastRunStateDirectory ||
            hasLiveRunMarker(runDirectory) ||
            !isSafeDirectoryPath(runDirectory, reportsRoot)
        )
            continue;

        for (const name of configuredNames) {
            const destination = resolveProjectDestination(runDirectory, name, "runDestination");
            removeExpiredDirectory(destination, cutoff, reportsRoot);
        }
    }
}

/** Keep the latest completed Playwright last-run state available to seed --last-failed. */
function findLatestLastRunStateDirectory(reportsRoot: string): string | undefined {
    let names: string[];
    try {
        names = readdirSync(reportsRoot);
    } catch {
        return undefined;
    }

    let latest: { readonly directory: string; readonly modifiedAt: number } | undefined;
    for (const name of names) {
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) continue;
        const directory = path.resolve(reportsRoot, name);
        if (path.dirname(directory) !== path.resolve(reportsRoot)) continue;
        try {
            const directoryStats = lstatSync(directory);
            if (!directoryStats.isDirectory() || directoryStats.isSymbolicLink()) continue;
            try {
                if (hasLiveRunMarker(directory)) continue;
            } catch (cause) {
                if (!(cause instanceof Error && "code" in cause && cause.code === "ENOENT"))
                    throw cause;
            }
            const testResultsDirectory = resolveProjectDestination(
                directory,
                reportingConfig.destinations.artifacts.path,
                "testResults"
            );
            const statePath = path.join(testResultsDirectory, ".last-run.json");
            const stateStats = lstatSync(statePath);
            if (!stateStats.isFile() || stateStats.isSymbolicLink()) continue;
            if (!latest || stateStats.mtimeMs > latest.modifiedAt) {
                latest = { directory, modifiedAt: stateStats.mtimeMs };
            }
        } catch (cause) {
            if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") continue;
            // A malformed unrelated run must not block retention cleanup.
        }
    }
    return latest?.directory;
}

/** Treat markers from interrupted processes as stale so retention can recover. */
function hasLiveRunMarker(runDirectory: string): boolean {
    const marker = path.join(runDirectory, "framework-active.marker");
    try {
        const stats = lstatSync(marker);
        if (stats.isSymbolicLink() || !stats.isFile()) return true;
        const pidText = readFileSync(marker, "utf8").trim();
        if (!/^\d+$/.test(pidText)) return true;
        try {
            process.kill(Number(pidText), 0);
            return true;
        } catch (cause) {
            if (!(cause instanceof Error && "code" in cause && cause.code === "ESRCH")) return true;
        }
        unlinkSync(marker);
        return false;
    } catch (cause) {
        if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") return false;
        return true;
    }
}

function removeExpiredDirectory(directory: string, cutoff: number, trustedRoot: string): void {
    try {
        const stats = lstatSync(directory);
        const createdAt = stats.birthtimeMs || stats.mtimeMs;
        if (
            !stats.isDirectory() ||
            stats.isSymbolicLink() ||
            createdAt >= cutoff ||
            !isSafeDirectoryPath(directory, trustedRoot)
        )
            return;
        rmSync(directory, { recursive: true });
    } catch {
        // Cleanup is best-effort; report retention must not prevent a test run.
    }
}

function isSafeDirectoryPath(directory: string, trustedRoot: string): boolean {
    const root = path.resolve(trustedRoot);
    const target = path.resolve(directory);
    const relative = path.relative(root, target);
    if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative))
        return false;

    let current = root;
    try {
        const rootStats = lstatSync(current);
        if (rootStats.isSymbolicLink() || !rootStats.isDirectory()) return false;
        for (const segment of relative.split(path.sep).filter(Boolean)) {
            current = path.join(current, segment);
            const stats = lstatSync(current);
            if (stats.isSymbolicLink() || !stats.isDirectory()) return false;
        }
        return true;
    } catch {
        return false;
    }
}
