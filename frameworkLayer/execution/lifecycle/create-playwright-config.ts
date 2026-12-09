import path from "node:path";

import { defineConfig } from "@playwright/test";

import { playwrightSettings } from "@config/playwright.config";

import type { OperationScope } from "@config/execution/execution.types";

import { validateNativeReporterDestinations } from "../artifacts/artifact-paths";

import { resolveDiscoveryDirectories } from "../discovery/execution-registry";

import {
    businessDiscoveryRequirements,
    frameworkRequirements
} from "../parameters/parameter-resolver";

import { initializeConfiguration } from "./initialize-execution";

/**
 * Construct native Playwright configuration for an
 * explicitly selected operation scope.
 *
 * Authoritative settings remain owned by configLayer.
 * Native Playwright retains discovery and execution ownership.
 */
export function createPlaywrightConfig(projectRoot: string, operationScope: OperationScope) {
    const { execution, browser, reporting } = playwrightSettings;

    validateNativeReporterDestinations(projectRoot);

    const configuration = initializeConfiguration({
        operationScope,
        requirements:
            operationScope === "business" ? businessDiscoveryRequirements : frameworkRequirements
    });

    const { resolvedParameters } = configuration;

    const testMatch =
        operationScope === "framework"
            ? ["**/frameworkTests/**/*.spec.ts"]
            : resolveDiscoveryDirectories(
                  resolvedParameters.hierarchy,
                  resolvedParameters.approach.value
              ).map(({ directory }) => `**/automationLayer/${directory}/**/*.spec.ts`);

    const executionReporter = path.join(
        projectRoot,
        "frameworkLayer/execution/reporters/execution.reporter.ts"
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

        outputDir: path.join(projectRoot, reporting.artifacts),

        reporter:
            resolvedParameters.mode.value === "discovery"
                ? [["list"]]
                : [
                      ["list"],
                      [
                          "html",
                          {
                              outputFolder: path.join(projectRoot, reporting.html),
                              open: "never"
                          }
                      ],
                      [
                          "json",
                          {
                              outputFile: path.join(projectRoot, reporting.json)
                          }
                      ],
                      [
                          "junit",
                          {
                              outputFile: path.join(projectRoot, reporting.junit)
                          }
                      ],
                      [executionReporter]
                  ],

        use: {
            headless: browser.headless,
            viewport: browser.viewport,
            screenshot: {
                mode: "only-on-failure",
                fullPage: true
            },
            video: "off",
            trace: "retain-on-failure"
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
