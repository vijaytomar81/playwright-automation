import { isDeepStrictEqual } from "node:util";

import { test as base } from "@playwright/test";

import { FrameworkError } from "../errors/framework-error";

import { requireConfigurationContext, requireRunContext } from "../context/context-propagation";

import { validateExecutionMode } from "../lifecycle/initialize-execution";

import {
    resolveOperationRequirements,
    validateExecutionParameters
} from "../parameters/parameter-resolver";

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

/**
 * Extend native Playwright with framework execution
 * context and automatic worker-level validation.
 *
 * Native Playwright retains ownership of worker
 * scheduling, replacement and resource lifecycle.
 */
export const test = base.extend<object, ExecutionWorkerFixtures>({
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
