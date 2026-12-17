import { lstatSync, readdirSync, rmSync } from "node:fs";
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
    for (const name of names) {
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]*_\d{8}_\d{6}_\d{3}(?:_\d{3})?$/.test(name)) continue;
        const runDirectory = path.resolve(reportsRoot, name);
        if (
            path.dirname(runDirectory) !== path.resolve(reportsRoot) ||
            runDirectory === activeRunDirectory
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

    for (const name of configuredNames) {
        const stagingDestination = resolveProjectDestination(
            projectRoot,
            name,
            "directoryDestination"
        );
        removeExpiredDirectory(stagingDestination, cutoff, projectRoot);
    }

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
            !isSafeDirectoryPath(runDirectory, reportsRoot)
        )
            continue;

        for (const name of configuredNames) {
            const destination = resolveProjectDestination(runDirectory, name, "runDestination");
            removeExpiredDirectory(destination, cutoff, reportsRoot);
        }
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
