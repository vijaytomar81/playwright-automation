import { lstatSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";

import { validateArtifactDestinations } from "../artifacts/artifact-paths";
import { removeExpiredFolderDestinations, removeExpiredRunDirectories } from "./artifact-cleanup";

import { FrameworkError } from "../errors/framework-error";
import { loadEnvironmentDetails } from "../endpoints/environment-details";
import { loadEnvironmentSecrets } from "../endpoints/environment-secrets";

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
function prepareReservedRunDirectory(projectRoot: string, context: RunContext): RunContext {
    mkdirSync(path.dirname(context.artifacts.runDirectory), { recursive: true });
    try {
        mkdirSync(context.artifacts.runDirectory, { recursive: false });
        writeFileSync(context.artifacts.activeRunMarker, String(process.pid), { flag: "wx" });
    } catch (cause) {
        if (!(cause instanceof Error && "code" in cause && cause.code === "EEXIST")) throw cause;
    }
    const directoryStats = lstatSync(context.artifacts.runDirectory);
    const markerStats = lstatSync(context.artifacts.activeRunMarker);
    if (
        directoryStats.isSymbolicLink() ||
        !directoryStats.isDirectory() ||
        markerStats.isSymbolicLink() ||
        !markerStats.isFile()
    ) {
        throw new FrameworkError({
            category: "initialization",
            code: "INVALID_RUN_WORKSPACE",
            message: "The RunId workspace must be a reserved physical directory."
        });
    }
    mkdirSync(path.dirname(context.artifacts.frameworkErrorsJson), { recursive: true });
    removeExpiredRunDirectories(context.artifacts.reportsRoot, context.artifacts.runDirectory);
    removeExpiredFolderDestinations(
        projectRoot,
        context.artifacts.reportsRoot,
        context.artifacts.runDirectory
    );
    return context;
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

    const selectedEnvironment = context.resolvedParameters.environment?.value;
    if (selectedEnvironment !== undefined) {
        loadEnvironmentSecrets(projectRoot, selectedEnvironment);
        loadEnvironmentDetails(selectedEnvironment);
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
        return prepareReservedRunDirectory(projectRoot, context);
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
