import {
    constants,
    copyFileSync,
    lstatSync,
    mkdirSync,
    readdirSync,
    renameSync,
    rmSync
} from "node:fs";
import path from "node:path";

import { reportingConfig } from "@config/execution/reporting.config";
import { resolveArtifactPaths, resolveProjectDestination } from "../artifacts/artifact-paths";
import { FrameworkError } from "../errors/framework-error";
import type { RunContext } from "../context/context.types";

/** Detect when the caller supplied Playwright's own alternate state-file path. */
export function usesCustomLastRunFile(
    environment: NodeJS.ProcessEnv = process.env,
    argumentsList: readonly string[] = process.argv
): boolean {
    return (
        Boolean(environment.PLAYWRIGHT_LAST_RUN_OUTPUT_FILE) ||
        argumentsList.some(
            (argument) =>
                argument === "--last-failed-file" || argument.startsWith("--last-failed-file=")
        )
    );
}

/** Seed this invocation's private output with the last completed run's native state. */
export function seedLastRunState(projectRoot: string, stagingDirectory: string): void {
    const reportsRoot = resolveProjectDestination(
        projectRoot,
        reportingConfig.reportRoot,
        "reportRoot"
    );
    let names: string[];
    try {
        const reportsStats = lstatSync(reportsRoot);
        if (reportsStats.isSymbolicLink() || !reportsStats.isDirectory()) return;
        names = readdirSync(reportsRoot);
    } catch (cause) {
        if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") return;
        throw cause;
    }

    let latest: { readonly path: string; readonly modifiedAt: number } | undefined;
    for (const name of names) {
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) continue;
        const runDirectory = path.join(reportsRoot, name);
        try {
            const runStats = lstatSync(runDirectory);
            if (!runStats.isDirectory() || runStats.isSymbolicLink()) continue;
            try {
                lstatSync(path.join(runDirectory, "framework-active.marker"));
                continue;
            } catch (cause) {
                if (!(cause instanceof Error && "code" in cause && cause.code === "ENOENT"))
                    throw cause;
            }

            const artifacts = resolveArtifactPaths({ projectRoot, runId: name });
            const lastRunPath = path.join(artifacts.testResults, ".last-run.json");
            const lastRunStats = lstatSync(lastRunPath);
            if (!lastRunStats.isFile() || lastRunStats.isSymbolicLink()) continue;
            if (!latest || lastRunStats.mtimeMs > latest.modifiedAt) {
                latest = { path: lastRunPath, modifiedAt: lastRunStats.mtimeMs };
            }
        } catch (cause) {
            if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") continue;
            throw cause;
        }
    }
    if (!latest) return;

    const outputDirectory = resolveProjectDestination(
        stagingDirectory,
        reportingConfig.destinations.artifacts.path,
        "testResultsStaging"
    );
    mkdirSync(outputDirectory, { recursive: true });
    try {
        copyFileSync(
            latest.path,
            path.join(outputDirectory, ".last-run.json"),
            constants.COPYFILE_EXCL
        );
    } catch (cause) {
        // Playwright loads config in more than one process for a multi-worker run.
        // The first loader seeds this invocation's shared staging file.
        if (cause instanceof Error && "code" in cause && cause.code === "EEXIST") return;
        throw cause;
    }
}

/** Archive Playwright's updated operational state after its internal reporter runs. */
export function preserveLastRunState(context: RunContext): void {
    const sourceDirectory = resolveProjectDestination(
        context.artifacts.stagingDirectory,
        reportingConfig.destinations.artifacts.path,
        "testResultsStaging"
    );
    const source = path.join(sourceDirectory, ".last-run.json");
    let sourceStats;
    try {
        sourceStats = lstatSync(source);
    } catch (cause) {
        if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") return;
        throw cause;
    }
    if (sourceStats.isSymbolicLink() || !sourceStats.isFile()) {
        throw new FrameworkError({
            category: "finalization",
            code: "INVALID_LAST_RUN_STATE",
            message: "Playwright's last-run state must be a regular file."
        });
    }

    mkdirSync(context.artifacts.testResults, { recursive: true });
    const destination = path.join(context.artifacts.testResults, ".last-run.json");
    const temporary = `${destination}.${context.artifacts.invocationId}.tmp`;
    try {
        copyFileSync(source, temporary, constants.COPYFILE_EXCL);
        renameSync(temporary, destination);
    } catch (cause) {
        rmSync(temporary, { force: true });
        throw cause;
    }
}
