import { lstatSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";

import { reportingConfig } from "@config/execution/reporting.config";
import {
    resolveArtifactPaths,
    resolveProjectDestination,
    validateArtifactDestinations
} from "../artifacts/artifact-paths";
import { removeExpiredFolderDestinations, removeExpiredRunDirectories } from "./artifact-cleanup";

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
            runId,
            invocationId: context.artifacts.invocationId
        });

        try {
            mkdirSync(artifacts.runDirectory, {
                recursive: false
            });

            writeFileSync(artifacts.activeRunMarker, String(process.pid), { flag: "wx" });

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
            runId: context.identity.runId,
            invocationId: context.artifacts.invocationId
        },
        context.artifacts
    );

    try {
        const stagingRoot = path.dirname(context.artifacts.stagingDirectory);
        prepareReportsRoot(projectRoot, stagingRoot);
        try {
            mkdirSync(context.artifacts.stagingDirectory, { recursive: false });
        } catch (cause) {
            if (!(cause instanceof Error && "code" in cause && cause.code === "EEXIST"))
                throw cause;
            const stageStats = lstatSync(context.artifacts.stagingDirectory);
            if (stageStats.isSymbolicLink() || !stageStats.isDirectory()) throw cause;
        }
        const frameworkErrorsStaging = resolveProjectDestination(
            context.artifacts.stagingDirectory,
            reportingConfig.destinations.frameworkErrors.path,
            "frameworkErrorsStaging"
        );
        mkdirSync(path.dirname(frameworkErrorsStaging), {
            recursive: true
        });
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
