import { isDeepStrictEqual } from "node:util";
import path from "node:path";

import { test as base } from "@playwright/test";
import { discoveryConfig } from "@config/execution/discovery.config";

import { FrameworkError } from "../errors/framework-error";

import { requireConfigurationContext, requireRunContext } from "../context/context-propagation";

import { validateExecutionMode } from "../lifecycle/initialize-execution";

import {
    resolveOperationRequirements,
    validateExecutionParameters
} from "../parameters/parameter-resolver";
import { resolveDiscoveryDirectories } from "../discovery/execution-registry";
import { readPreparationState } from "../lifecycle/preparation-state";

import type { RunContext, WorkerContext } from "../context/context.types";

/**
 * Native worker-scoped execution fixtures.
 *
 * Immutable execution information remains separate
 * from mutable browser and test resources.
 */
export interface ExecutionWorkerFixtures {
    readonly runContext: RunContext;
    readonly workerContext: WorkerContext;
}

export interface ExecutionTestFixtures {
    readonly channelPreparationSkip: void;
}

/**
 * Extend native Playwright with framework execution
 * context and automatic worker-level validation.
 *
 * Native Playwright retains ownership of worker
 * scheduling, replacement and resource lifecycle.
 */
export const test = base.extend<ExecutionTestFixtures, ExecutionWorkerFixtures>({
    runContext: [
        // eslint-disable-next-line no-empty-pattern -- Playwright requires fixture dependency destructuring.
        async ({}, use) => {
            const configuration = requireConfigurationContext();

            validateExecutionMode(configuration);

            const context = requireRunContext();

            if (
                configuration.operationScope !== context.operationScope ||
                !isDeepStrictEqual(
                    configuration.requestedParameters,
                    context.requestedParameters
                ) ||
                !isDeepStrictEqual(configuration.resolvedParameters, context.resolvedParameters)
            ) {
                throw new FrameworkError({
                    category: "initialization",
                    code: "INCONSISTENT_WORKER_CONFIGURATION",
                    message: "The propagated run context does not match the worker configuration."
                });
            }

            const requirements = resolveOperationRequirements(
                context.operationScope === "automation",
                context.resolvedParameters.mode.value
            );

            validateExecutionParameters(context.requestedParameters, requirements);

            await use(context);
        },
        {
            scope: "worker",
            auto: true
        }
    ],

    channelPreparationSkip: [
        async ({ runContext }, use, testInfo) => {
            if (runContext.operationScope === "automation") {
                const preparation = readPreparationState();
                const approach = runContext.resolvedParameters.approach.value;
                const directories = discoveryConfig.automationRoots.flatMap((root) =>
                    resolveDiscoveryDirectories(
                        runContext.resolvedParameters.hierarchy,
                        approach,
                        root,
                        discoveryConfig.approachDirectories[approach]
                    )
                );
                const relativeFile = path
                    .relative(testInfo.config.rootDir, testInfo.file)
                    .split(path.sep)
                    .join("/");
                const directory = directories.find(({ directory: candidate }) =>
                    relativeFile.startsWith(`${candidate}/`)
                );
                const hierarchy = directory?.hierarchy;
                const failedChannel = preparation?.failedChannels?.find(
                    (failed) =>
                        failed.business.toLowerCase() === hierarchy?.business?.toLowerCase() &&
                        failed.brand.toLowerCase() === hierarchy?.brand?.toLowerCase() &&
                        failed.product.toLowerCase() === hierarchy?.product?.toLowerCase() &&
                        failed.channel.toLowerCase() === hierarchy?.channel?.toLowerCase()
                );
                if (failedChannel) {
                    const diagnostics = preparation?.reportPath
                        ? ` Diagnostics: ${path.relative(testInfo.config.rootDir, preparation.reportPath).split(path.sep).join("/")}.`
                        : "";
                    test.skip(
                        true,
                        `Data preparation failed for ${failedChannel.business} / ${failedChannel.brand} / ${failedChannel.product} / ${failedChannel.channel}: ${failedChannel.reason}${diagnostics}`
                    );
                }
            }
            await use();
        },
        { auto: true }
    ],

    workerContext: [
        async ({ runContext, browserName }, use, workerInfo) => {
            const context: WorkerContext = Object.freeze({
                run: runContext,

                identity: Object.freeze({
                    workerIndex: workerInfo.workerIndex,

                    parallelIndex: workerInfo.parallelIndex
                }),

                browserName
            });

            await use(context);
        },
        {
            scope: "worker"
        }
    ]
});

export { expect } from "@playwright/test";
