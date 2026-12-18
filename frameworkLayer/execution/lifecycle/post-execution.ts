import { cp, lstat } from "node:fs/promises";
import path from "node:path";

import { reportingConfig } from "@config/execution/reporting.config";
import { resolveProjectDestination } from "../artifacts/artifact-paths";

import { FrameworkError } from "../errors/framework-error";

import {
    createErrorRecord,
    reportErrorToConsole,
    persistErrorRecord
} from "../errors/error-reporter";

import type { RunContext } from "../context/context.types";

/**
 * A named finalization operation supplied by the
 * calling lifecycle component.
 *
 * Finalization operations must not replace native
 * Playwright resource ownership.
 */
export interface FinalizationOperation {
    readonly name: string;
    readonly execute: () => void | Promise<void>;
}

/**
 * Controlled finalization input contract.
 */
export interface PostExecutionOptions {
    readonly context: RunContext;
    readonly operations: readonly FinalizationOperation[];
}

/**
 * Immutable finalization result.
 *
 * Native execution outcomes remain separately owned
 * by Playwright and must not be overwritten.
 */
export interface FinalizationResult {
    readonly successful: boolean;
    readonly completedOperations: readonly string[];
    readonly failedOperations: readonly string[];
}

/**
 * Execute applicable finalization operations in order.
 *
 * Failure of one operation must not prevent subsequent
 * independent finalization operations from being attempted.
 *
 * Finalization failures are reported separately from
 * native execution failures.
 */
export async function postExecution(options: PostExecutionOptions): Promise<FinalizationResult> {
    const completedOperations: string[] = [];
    const failedOperations: string[] = [];
    const frameworkErrorsStaging = resolveProjectDestination(
        options.context.artifacts.stagingDirectory,
        reportingConfig.destinations.frameworkErrors.path,
        "frameworkErrorsStaging"
    );

    for (const operation of options.operations) {
        try {
            await operation.execute();

            completedOperations.push(operation.name);
        } catch (cause) {
            failedOperations.push(operation.name);

            const error = new FrameworkError({
                category: "finalization",
                code: "FINALIZATION_OPERATION_FAILED",
                message: "A framework finalization operation failed.",
                details: {
                    operation: operation.name
                },
                cause
            });

            const record = createErrorRecord(error, options.context.identity.runId);

            reportErrorToConsole(record);

            try {
                await persistErrorRecord(record, {
                    json: frameworkErrorsStaging
                });
            } catch (persistenceError) {
                const diagnosticError =
                    persistenceError instanceof FrameworkError
                        ? persistenceError
                        : new FrameworkError({
                              category: "reporting",
                              code: "FRAMEWORK_ERROR_PERSISTENCE_FAILED",
                              message: "Unable to persist finalization diagnostics.",
                              cause: persistenceError
                          });

                reportErrorToConsole(
                    createErrorRecord(diagnosticError, options.context.identity.runId)
                );
            }
        }
    }

    return Object.freeze({
        successful: failedOperations.length === 0,
        completedOperations: Object.freeze(completedOperations),
        failedOperations: Object.freeze(failedOperations)
    });
}

/**
 * Preserve native Playwright artifacts without modifying
 * their contents or replacing existing destinations.
 */
export async function preserveNativeArtifacts(
    projectRoot: string,
    context: RunContext,
    allowMissing = false
): Promise<void> {
    const reporting = reportingConfig.destinations;
    const stagingDirectory = context.artifacts.stagingDirectory;

    const artifacts = [
        {
            name: reporting.artifacts.path,
            source: resolveProjectDestination(
                stagingDirectory,
                reporting.artifacts.path,
                "testResultsStaging"
            ),
            destination: context.artifacts.testResults,
            directory: true
        },
        {
            name: reporting.html.path,
            source: resolveProjectDestination(
                stagingDirectory,
                reporting.html.path,
                "playwrightReportStaging"
            ),
            destination: context.artifacts.playwrightReport,
            directory: true
        },
        {
            name: reporting.json.path,
            source: resolveProjectDestination(
                stagingDirectory,
                reporting.json.path,
                "nativeJsonStaging"
            ),
            destination: context.artifacts.nativeJson,
            directory: false
        },
        {
            name: reporting.junit.path,
            source: resolveProjectDestination(
                stagingDirectory,
                reporting.junit.path,
                "nativeJunitStaging"
            ),
            destination: context.artifacts.nativeJunit,
            directory: false
        }
    ] as const;

    for (const artifact of artifacts) {
        const source = artifact.source;
        const relativeSource = path.relative(path.resolve(projectRoot), path.resolve(source));
        if (
            relativeSource === ".." ||
            relativeSource.startsWith(`..${path.sep}`) ||
            path.isAbsolute(relativeSource)
        ) {
            throw new FrameworkError({
                category: "finalization",
                code: "UNSAFE_NATIVE_ARTIFACT_SOURCE",
                message: "The native artifact source escapes the project root.",
                details: { artifact: artifact.name }
            });
        }

        let stats;

        try {
            stats = await lstat(source);
        } catch (cause) {
            if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") {
                if (allowMissing || artifact.name === reporting.artifacts.path) {
                    continue;
                }

                throw new FrameworkError({
                    category: "finalization",
                    code: "MISSING_NATIVE_ARTIFACT",
                    message: "An expected native Playwright artifact is missing.",
                    details: {
                        artifact: artifact.name
                    },
                    cause
                });
            }

            throw cause;
        }

        if (
            stats.isSymbolicLink() ||
            (artifact.directory ? !stats.isDirectory() : !stats.isFile())
        ) {
            throw new FrameworkError({
                category: "finalization",
                code: "INVALID_NATIVE_ARTIFACT",
                message: "The native artifact has an unexpected filesystem type.",
                details: {
                    artifact: artifact.name
                }
            });
        }

        await cp(source, artifact.destination, {
            recursive: artifact.directory,
            force: false,
            errorOnExist: true
        });
    }
}
