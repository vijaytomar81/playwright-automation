import path from "node:path";
import { defineConfig } from "@playwright/test";

import { playwrightSettings } from "@config/playwright.config";
import { discoveryConfig } from "@config/execution/discovery.config";
import { reportingConfig } from "@config/execution/reporting.config";
import {
    overallStatusConfig,
    validateOverallStatusConfig
} from "@reporting/config/overall-status.config";
import { evidenceFields } from "@reporting/schema/evidence.schema";
import { summarySchema } from "@reporting/schema/summary.schema";
import { validateReportingConfiguration } from "@reporting/config/validate-reporting-config";
import { reportingStyles } from "@reporting/style/reporting.style";
import { validateReportingStyles } from "@reporting/style/apply-reporting-style";
import { FrameworkError } from "../errors/framework-error";

import type { OperationScope } from "@config/execution/execution.types";

import {
    resolveArtifactPaths,
    resolveProjectDestination,
    validateNativeReporterDestinations
} from "../artifacts/artifact-paths";

import { resolveDiscoveryDirectories } from "../discovery/execution-registry";

import {
    automationDiscoveryRequirements,
    frameworkRequirements,
    resolveOperationRequirements
} from "../parameters/parameter-resolver";

import { initializeConfiguration } from "./initialize-execution";
import { prepareExecutionData } from "./data-preparation";
import { clearPreparationState, publishPreparationState } from "./preparation-state";
import { prepareInvocationStaging } from "./invocation-staging";
import { seedLastRunState, usesCustomLastRunFile } from "./last-run-state";

/**
 * Construct native Playwright configuration for an
 * explicitly selected operation scope.
 *
 * Authoritative settings remain owned by configLayer.
 * Native Playwright retains discovery and execution ownership.
 */
export function createPlaywrightConfig(projectRoot: string, operationScope: OperationScope) {
    const { execution, browser } = playwrightSettings;

    validateReportingConfiguration({
        fields: evidenceFields,
        summary: summarySchema
    });
    validateReportingStyles(reportingStyles, evidenceFields, summarySchema);
    validateOverallStatusConfig(overallStatusConfig);
    const preliminaryConfiguration = initializeConfiguration({
        operationScope,
        requirements:
            operationScope === "automation"
                ? automationDiscoveryRequirements
                : frameworkRequirements
    });
    const requirements = resolveOperationRequirements(
        operationScope === "automation",
        preliminaryConfiguration.resolvedParameters.mode.value
    );
    const configuration =
        requirements === automationDiscoveryRequirements
            ? preliminaryConfiguration
            : initializeConfiguration({ operationScope, requirements });

    const { resolvedParameters } = configuration;
    const executionMode = resolvedParameters.mode.value === "execution";
    const invocationId = executionMode ? prepareInvocationStaging(projectRoot) : undefined;
    const invocationArtifacts = invocationId
        ? resolveArtifactPaths({ projectRoot, runId: invocationId, invocationId })
        : undefined;
    const resolveStagingDestination = (name: string, parameter: string): string | undefined =>
        invocationArtifacts
            ? resolveProjectDestination(invocationArtifacts.stagingDirectory, name, parameter)
            : undefined;
    const usesInvocationLastRunState = !usesCustomLastRunFile();
    if (invocationArtifacts && usesInvocationLastRunState) {
        seedLastRunState(projectRoot, invocationArtifacts.stagingDirectory);
    }
    validateNativeReporterDestinations(projectRoot, process.env, reportingConfig, invocationId);

    // Data preparation must finish before Playwright imports and registers test files.
    clearPreparationState();
    try {
        const preparation = prepareExecutionData(projectRoot, configuration, {
            diagnosticsReportPath: resolveStagingDestination(
                reportingConfig.destinations.dataGenerationLogs.path,
                "dataGenerationLogsStaging"
            ),
            generatedDataRoot: resolveStagingDestination(
                reportingConfig.destinations.testData.path,
                "generatedDataStaging"
            )
        });
        if (preparation && resolvedParameters.mode.value === "execution") {
            publishPreparationState({
                reportPath: preparation.reportPath,
                failed: preparation.failed,
                failedChannels: preparation.failedChannels
            });
        }
    } catch (cause) {
        if (operationScope !== "automation" || resolvedParameters.mode.value !== "execution")
            throw cause;
        // Global setup stops native execution after reporters can be initialized.
        const reportPath =
            cause instanceof FrameworkError && typeof cause.details.diagnosticsPath === "string"
                ? cause.details.diagnosticsPath
                : undefined;
        publishPreparationState({
            failed: true,
            ...(reportPath ? { reportPath } : {}),
            ...(cause instanceof FrameworkError ? { failureCode: cause.code } : {})
        });
    }

    validatePathConfiguration();
    const testMatch =
        operationScope === "framework"
            ? discoveryConfig.frameworkRoots.flatMap((root) =>
                  discoveryConfig.matchingPatterns.map((pattern) => `**/${root}/${pattern}`)
              )
            : discoveryConfig.automationRoots.flatMap((root) =>
                  resolveDiscoveryDirectories(
                      resolvedParameters.hierarchy,
                      resolvedParameters.approach.value,
                      root,
                      discoveryConfig.approachDirectories[resolvedParameters.approach.value]
                  ).flatMap(({ directory }) =>
                      discoveryConfig.matchingPatterns.map(
                          (pattern) => `**/${directory}/${pattern}`
                      )
                  )
              );

    const executionReporter = path.join(
        projectRoot,
        "frameworkLayer/execution/reporters/execution.reporter.ts"
    );

    const allureResultsDirectory = resolveStagingDestination(
        reportingConfig.destinations.allureResults.path,
        "allureResultsStaging"
    );

    return defineConfig({
        testDir: projectRoot,

        testMatch,

        testIgnore: [
            "**/node_modules/**",
            "**/dist/**",
            "**/build/**",
            "**/coverage/**",
            "**/test-results/**",
            "**/playwright-run-staging/**",
            "**/playwright-report/**",
            "**/blob-report/**",
            "**/allure-results/**",
            "**/allure-report/**",
            "**/evidence-reports/**",
            "**/custom-test-reports/**",
            "**/common-job/**",
            "**/reports/**",
            "**/projectReview/**"
        ],

        fullyParallel: execution.fullyParallel,
        forbidOnly: Boolean(process.env.CI),
        workers: execution.workers,
        retries: execution.retries,
        repeatEach: resolvedParameters.repeat.value,
        timeout: execution.timeout,

        expect: {
            timeout: execution.expectTimeout
        },

        globalSetup: path.join(projectRoot, "frameworkLayer/execution/lifecycle/global-setup.ts"),

        outputDir:
            resolveStagingDestination(
                reportingConfig.destinations.artifacts.path,
                "testResultsStaging"
            ) ?? path.join(projectRoot, reportingConfig.destinations.artifacts.path),

        reporter:
            resolvedParameters.mode.value === "discovery"
                ? [["list"]]
                : [
                      ["list"],
                      [
                          "html",
                          {
                              outputFolder:
                                  resolveStagingDestination(
                                      reportingConfig.destinations.html.path,
                                      "playwrightReportStaging"
                                  ) ??
                                  path.join(projectRoot, reportingConfig.destinations.html.path),
                              open: "never"
                          }
                      ],
                      [
                          "json",
                          {
                              outputFile:
                                  resolveStagingDestination(
                                      reportingConfig.destinations.json.path,
                                      "nativeJsonStaging"
                                  ) ??
                                  path.join(projectRoot, reportingConfig.destinations.json.path)
                          }
                      ],
                      [
                          "junit",
                          {
                              outputFile:
                                  resolveStagingDestination(
                                      reportingConfig.destinations.junit.path,
                                      "nativeJunitStaging"
                                  ) ??
                                  path.join(projectRoot, reportingConfig.destinations.junit.path)
                          }
                      ],
                      ["allure-playwright", { resultsDir: allureResultsDirectory }],
                      [
                          executionReporter,
                          { allureResultsDirectory, invocationId, usesInvocationLastRunState }
                      ]
                  ],

        use: {
            headless: browser.headless,
            viewport: browser.viewport,
            screenshot: execution.artifacts.screenshot,
            video: execution.artifacts.video,
            trace: execution.artifacts.trace
        },

        projects: [
            {
                name: execution.projectName,
                use: {
                    browserName: resolvedParameters.browser.value
                }
            }
        ]
    });
}

function validatePathConfiguration(): void {
    const roots = [
        ...discoveryConfig.automationRoots,
        ...discoveryConfig.frameworkRoots,
        ...Object.values(discoveryConfig.approachDirectories)
    ];
    if (
        roots.some(
            (value) =>
                path.isAbsolute(value) ||
                value
                    .split(/[\\/]/)
                    .some((part) => !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(part) || part === "..")
        )
    ) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_DISCOVERY_CONFIGURATION",
            message: "Discovery paths must contain safe relative path segments."
        });
    }
    if (
        discoveryConfig.matchingPatterns.length === 0 ||
        new Set(
            Object.values(discoveryConfig.approachDirectories).map((value) => value.toLowerCase())
        ).size !== Object.keys(discoveryConfig.approachDirectories).length
    ) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_DISCOVERY_CONFIGURATION",
            message:
                "Discovery patterns and approach directories must be configured without conflicts."
        });
    }
}
