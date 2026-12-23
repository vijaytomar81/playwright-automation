import path from "node:path";
import { lstatSync, unlinkSync } from "node:fs";

import { discoveryConfig } from "@config/execution/discovery.config";
import { reportingConfig } from "@config/execution/reporting.config";

import type { FullConfig, FullResult, Reporter, Suite } from "@playwright/test/reporter";

import {
    clearRunContext,
    publishRunContext,
    requireConfigurationContext
} from "../context/context-propagation";

import { resolveDiscoveryDirectories } from "../discovery/execution-registry";
import { validateNativeTests } from "../discovery/test-validation";

import { FrameworkError } from "../errors/framework-error";
import { resolveArtifactPaths, resolveProjectDestination } from "../artifacts/artifact-paths";

import {
    createErrorRecord,
    reportErrorToConsole,
    persistErrorRecord
} from "../errors/error-reporter";

import { initializeExecution } from "../lifecycle/initialize-execution";
import { preExecution } from "../lifecycle/pre-execution";
import { clearPreparedRunWorkspace } from "../lifecycle/prepare-run-workspace";

import { postExecution } from "../lifecycle/post-execution";
import { preparationFailure, readPreparationState } from "../lifecycle/preparation-state";
import { reportingOperations } from "@reporting/finalization/reporting-operations";

import { resolveOperationRequirements } from "../parameters/parameter-resolver";

import type { RunContext, RunIdentity } from "../context/context.types";

/**
 * Coordinate framework lifecycle operations using
 * native Playwright reporter callbacks.
 *
 * Playwright retains ownership of discovery, selection,
 * scheduling, workers, browsers and test outcomes.
 */
export default class ExecutionReporter implements Reporter {
    private context: RunContext | undefined;
    private projectRoot: string | undefined;
    private preparationError: FrameworkError | undefined;
    private nativeTestsDiscovered = false;
    private finalizationSuccessful = false;
    private readonly allureResultsDirectory?: string;
    private readonly identity?: RunIdentity;

    constructor(options?: { allureResultsDirectory?: string; identity?: RunIdentity }) {
        this.allureResultsDirectory = options?.allureResultsDirectory;
        this.identity = options?.identity;
    }

    onBegin(config: FullConfig, suite: Suite): void {
        clearRunContext();

        this.context = undefined;
        this.projectRoot = undefined;
        this.preparationError = undefined;
        this.nativeTestsDiscovered = false;
        this.finalizationSuccessful = false;

        try {
            const configuration = requireConfigurationContext();
            const parameters = configuration.resolvedParameters;
            const discoveryOnly = parameters.mode.value === "discovery";
            const automationOperation = configuration.operationScope === "automation";

            if (discoveryOnly) {
                return;
            }

            if (config.configFile === undefined) {
                throw new FrameworkError({
                    category: "initialization",
                    code: "MISSING_PLAYWRIGHT_CONFIG_PATH",
                    message: "The native Playwright configuration path is unavailable."
                });
            }

            const projectRoot = path.dirname(config.configFile);
            this.projectRoot = projectRoot;
            this.validateNativeOutputDirectory(config, projectRoot);

            const requirements = resolveOperationRequirements(
                automationOperation,
                parameters.mode.value
            );

            const candidate = initializeExecution({
                projectRoot,
                configuration,
                requirements,
                identity: this.identity
            });

            this.context = preExecution({
                projectRoot,
                context: candidate,
                requirements
            });

            const preparation = readPreparationState();

            const nativeTests = suite.allTests();
            this.nativeTestsDiscovered = nativeTests.length > 0;
            const allChannelsFailed =
                preparation?.failed === true && (preparation.failedChannels?.length ?? 0) > 0;

            const directories = automationOperation
                ? resolveDiscoveryDirectories(
                      parameters.hierarchy,
                      parameters.approach.value,
                      "",
                      discoveryConfig.approachDirectories[parameters.approach.value]
                  )
                : [];

            validateNativeTests({
                projectRoot,
                operationScope: configuration.operationScope,
                tests: nativeTests,
                directories,
                inputs: configuration.requestedParameters,
                allowExternalSources: process.env.CUSTOM_PLAYWRIGHT_ANY_LOCATION === "true"
            });

            if (
                !nativeTests.some((test) => test.expectedStatus !== "skipped") &&
                !allChannelsFailed
            ) {
                throw new FrameworkError({
                    category: "planning",
                    code: "NO_EXECUTABLE_TESTS",
                    message: "No eligible tests are available for execution."
                });
            }

            publishRunContext(this.context);
            if (allChannelsFailed && preparation) {
                this.preparationError = preparationFailure(
                    preparation,
                    this.context.artifacts.dataGenerationLogs
                );
                reportErrorToConsole(
                    createErrorRecord(this.preparationError, this.context.identity.runId)
                );
            }
        } catch (cause) {
            clearRunContext();

            this.preparationError =
                cause instanceof FrameworkError
                    ? cause
                    : new FrameworkError({
                          category: "initialization",
                          code: "EXECUTION_PREPARATION_FAILED",
                          message: "Framework execution preparation failed.",
                          cause
                      });

            reportErrorToConsole(
                createErrorRecord(
                    this.preparationError,
                    this.context?.identity.runId ?? "unassigned"
                )
            );
        }
    }

    /**
     * Protect the configured native artifact destination.
     */
    private validateNativeOutputDirectory(config: FullConfig, projectRoot: string): void {
        const expectedOutputDirectory = resolveProjectDestination(
            this.identity
                ? resolveArtifactPaths({ projectRoot, runId: this.identity.runId }).runDirectory
                : projectRoot,
            reportingConfig.destinations.artifacts.path,
            "testResultsRun"
        );

        for (const project of config.projects) {
            if (path.resolve(project.outputDir) !== expectedOutputDirectory) {
                throw new FrameworkError({
                    category: "configuration",
                    code: "NATIVE_OUTPUT_DIRECTORY_OVERRIDE",
                    message:
                        "The native project output directory conflicts " +
                        "with the configured artifact destination.",
                    details: {
                        project: project.name
                    }
                });
            }
        }
    }

    /**
     * Preserve preparation diagnostics when a safe
     * run-specific directory has already been reserved.
     */
    private async persistPreparationError(): Promise<void> {
        if (this.context === undefined || this.preparationError === undefined) {
            return;
        }

        const record = createErrorRecord(this.preparationError, this.context.identity.runId);

        try {
            await persistErrorRecord(record, {
                json: this.context.artifacts.frameworkErrorsJson
            });
        } catch (cause) {
            const error =
                cause instanceof FrameworkError
                    ? cause
                    : new FrameworkError({
                          category: "reporting",
                          code: "FRAMEWORK_ERROR_PERSISTENCE_FAILED",
                          message: "Unable to persist preparation diagnostics.",
                          cause
                      });

            reportErrorToConsole(createErrorRecord(error, this.context.identity.runId));
        }
    }

    async onEnd(result: FullResult): Promise<{ status: FullResult["status"] } | void> {
        let frameworkFailed = this.preparationError !== undefined;

        const context = this.context;
        const projectRoot = this.projectRoot;

        await this.persistPreparationError();

        const preparation = readPreparationState();
        const noUsableDataChannels =
            preparation?.failed === true && (preparation.failedChannels?.length ?? 0) > 0;
        const dataPreparationFailed =
            !noUsableDataChannels &&
            (this.preparationError?.code === "DATA_PREPARATION_FAILED" ||
                this.preparationError?.code === "EXECUTION_PREPARATION_FAILED");
        const skipNativeResultIngestion =
            dataPreparationFailed ||
            (!this.nativeTestsDiscovered && this.preparationError !== undefined);
        const noExecutableTests = this.preparationError?.code === "NO_EXECUTABLE_TESTS";
        if (
            (!frameworkFailed ||
                dataPreparationFailed ||
                noUsableDataChannels ||
                noExecutableTests) &&
            context !== undefined &&
            projectRoot !== undefined &&
            context.resolvedParameters.mode.value === "execution"
        ) {
            const finalization = await postExecution({
                context,
                operations: reportingOperations({
                    projectRoot,
                    context,
                    result,
                    preparationFailed: skipNativeResultIngestion,
                    allureResultsDirectory: this.allureResultsDirectory
                })
            });
            frameworkFailed = frameworkFailed || !finalization.successful;
            this.finalizationSuccessful = finalization.successful;
        }

        if (frameworkFailed && result.status === "passed") {
            return {
                status: "failed"
            };
        }

        if (this.finalizationSuccessful) {
            // Playwright's HTML reporter prints the private RunId path from onExit.
            // Finalization has already published this report and printed the stable
            // project-root command, so suppress the duplicate private-path hint.
            process.stdin.isTTY = false;
        }
    }

    async onExit(): Promise<void> {
        const context = this.context;
        if (context) {
            this.releaseActiveRunMarker(context);
            clearPreparedRunWorkspace(context.identity.runId);
        }
        clearRunContext();
    }

    private releaseActiveRunMarker(context: RunContext): void {
        try {
            const stats = lstatSync(context.artifacts.activeRunMarker);
            if (stats.isFile() && !stats.isSymbolicLink()) {
                unlinkSync(context.artifacts.activeRunMarker);
            }
        } catch (cause) {
            if (!(cause instanceof Error && "code" in cause && cause.code === "ENOENT")) {
                reportErrorToConsole(
                    createErrorRecord(
                        cause instanceof FrameworkError
                            ? cause
                            : new FrameworkError({
                                  category: "finalization",
                                  code: "ACTIVE_RUN_MARKER_CLEANUP_FAILED",
                                  message: "The completed run marker could not be removed.",
                                  cause
                              }),
                        context.identity.runId
                    )
                );
            }
        }
    }

    printsToStdio(): boolean {
        return false;
    }
}
