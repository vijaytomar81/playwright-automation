import { lstatSync, mkdirSync, readdirSync, realpathSync, rmSync, unlinkSync } from "node:fs";
import path from "node:path";

import { reportingConfig } from "@config/execution/reporting.config";
import {
    resolveArtifactPaths,
    resolveProjectDestination,
    validateArtifactDestinations
} from "../artifacts/artifact-paths";

import { FrameworkError } from "../errors/framework-error";

import { resolveParameters, validateExecutionParameters } from "../parameters/parameter-resolver";

import type { RunContext } from "../context/context.types";

import type { ParameterResolutionRequirements } from "../parameters/parameter.types";

/**
 * Inputs required for execution preparation.
 */
export interface PreExecutionOptions {
    readonly projectRoot: string;
    readonly context: RunContext;
    readonly requirements: ParameterResolutionRequirements;
}

/**
 * Prepare and validate the reports root without
 * removing or replacing existing artifacts.
 */
function prepareReportsRoot(projectRoot: string, reportsRoot: string): void {
    mkdirSync(reportsRoot, {
        recursive: true
    });

    const rootStats = lstatSync(reportsRoot);

    if (rootStats.isSymbolicLink() || !rootStats.isDirectory()) {
        throw new FrameworkError({
            category: "initialization",
            code: "UNSAFE_REPORTS_ROOT",
            message: "The reports root must be a physical directory."
        });
    }

    const physicalProjectRoot = realpathSync(projectRoot);

    const physicalReportsRoot = realpathSync(reportsRoot);

    const relativeReportsRoot = path.relative(path.resolve(projectRoot), path.resolve(reportsRoot));
    const expectedReportsRoot = path.resolve(physicalProjectRoot, relativeReportsRoot);

    if (
        relativeReportsRoot === ".." ||
        relativeReportsRoot.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relativeReportsRoot) ||
        physicalReportsRoot !== expectedReportsRoot
    ) {
        throw new FrameworkError({
            category: "initialization",
            code: "UNSAFE_REPORTS_ROOT_LOCATION",
            message: "The reports root resolves outside its expected location."
        });
    }
}

/**
 * Atomically reserve a unique run directory.
 *
 * Existing destinations remain untouched.
 * Only an existing destination triggers a numeric suffix.
 */
function reserveRunDirectory(projectRoot: string, context: RunContext): RunContext {
    const baseRunId = context.identity.runId;

    for (let collision = 0; ; collision += 1) {
        const runId =
            collision === 0 ? baseRunId : `${baseRunId}_${String(collision).padStart(3, "0")}`;

        const artifacts = resolveArtifactPaths({
            projectRoot,
            runId
        });

        try {
            mkdirSync(artifacts.runDirectory, {
                recursive: false
            });

            mkdirSync(path.dirname(artifacts.frameworkErrorsStagingJson), { recursive: true });
            try {
                const previousLogs = lstatSync(artifacts.frameworkErrorsStagingJson);
                if (previousLogs.isSymbolicLink() || !previousLogs.isFile()) {
                    throw new FrameworkError({
                        category: "initialization",
                        code: "INVALID_FRAMEWORK_LOG_STAGING_FILE",
                        message: "The framework logs staging destination must be a regular file."
                    });
                }
                unlinkSync(artifacts.frameworkErrorsStagingJson);
            } catch (cause) {
                if (!(cause instanceof Error && "code" in cause && cause.code === "ENOENT"))
                    throw cause;
            }

            removeExpiredRunDirectories(artifacts.reportsRoot, artifacts.runDirectory);
            removeExpiredFolderDestinations(
                projectRoot,
                artifacts.reportsRoot,
                artifacts.runDirectory
            );

            return Object.freeze({
                ...context,
                identity: Object.freeze({
                    ...context.identity,
                    runId
                }),
                artifacts
            });
        } catch (cause) {
            if (cause instanceof Error && "code" in cause && cause.code === "EEXIST") {
                continue;
            }

            throw cause;
        }
    }
}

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

/** Remove expired directory destinations at staging and per-run locations. */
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
    const activeRunId = path.basename(activeRunPath);

    for (const name of configuredNames) {
        const stagingDestination = resolveProjectDestination(
            projectRoot,
            name,
            "directoryDestination"
        );
        removeExpiredRunSubdirectories(stagingDestination, activeRunId, cutoff, projectRoot);
        removeExpiredDirectory(stagingDestination, cutoff, projectRoot, activeRunId);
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
            removeExpiredRunSubdirectories(destination, activeRunId, cutoff, reportsRoot);
            removeExpiredDirectory(destination, cutoff, reportsRoot, activeRunId);
        }
    }
}

function removeExpiredRunSubdirectories(
    directory: string,
    activeRunId: string,
    cutoff: number,
    trustedRoot: string
): void {
    let names: string[];
    try {
        const stats = lstatSync(directory);
        if (
            stats.isSymbolicLink() ||
            !stats.isDirectory() ||
            !isSafeDirectoryPath(directory, trustedRoot)
        )
            return;
        names = readdirSync(directory);
    } catch {
        return;
    }

    for (const name of names) {
        if (
            name === activeRunId ||
            !/^[A-Za-z0-9][A-Za-z0-9._-]*_\d{8}_\d{6}_\d{3}(?:_\d{3})?$/.test(name)
        )
            continue;
        removeExpiredDirectory(path.join(directory, name), cutoff, trustedRoot);
    }
}

function removeExpiredDirectory(
    directory: string,
    cutoff: number,
    trustedRoot: string,
    preserveChildName?: string
): void {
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
        if (preserveChildName && readdirSync(directory).includes(preserveChildName)) return;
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

/**
 * Prepare the execution environment before test bodies
 * are permitted to execute.
 *
 * Mode-appropriate parameter validation precedes filesystem
 * preparation. Native Playwright retains ownership
 * of browser resources and native execution artifacts.
 */
export function preExecution(options: PreExecutionOptions): RunContext {
    const { context, requirements, projectRoot } = options;

    if (context.resolvedParameters.mode.value === "discovery") {
        resolveParameters({
            inputs: context.requestedParameters,
            requirements,
            allowDiscoveryBrowserFallback: true
        });
    } else {
        validateExecutionParameters(context.requestedParameters, requirements);
    }

    validateArtifactDestinations(
        {
            projectRoot,
            runId: context.identity.runId
        },
        context.artifacts
    );

    try {
        prepareReportsRoot(projectRoot, context.artifacts.reportsRoot);

        return reserveRunDirectory(projectRoot, context);
    } catch (cause) {
        if (cause instanceof FrameworkError) {
            throw cause;
        }

        throw new FrameworkError({
            category: "initialization",
            code: "RUN_ARTIFACT_PREPARATION_FAILED",
            message: "Unable to prepare a new run-specific artifact directory.",
            details: {
                runId: context.identity.runId
            },
            cause
        });
    }
}
