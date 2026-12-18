import { isDeepStrictEqual } from "node:util";

import { FrameworkError } from "../errors/framework-error";
import { hierarchyConfig } from "@config/execution/hierarchy.config";

import type { OperationScope } from "@config/execution/execution.types";

import {
    publishConfigurationContext,
    readScopedConfigurationContext
} from "../context/context-propagation";
import { createConfigurationContext, createRunContext } from "../context/run-context";

import type { ConfigurationContext, RunContext, RunIdentity } from "../context/context.types";

import type {
    ExecutionParameterInputs,
    ParameterResolutionRequirements,
    RawExecutionParameters
} from "../parameters/parameter.types";

/**
 * Inputs required for discovery-time initialization.
 *
 * Operation-specific requirements are supplied by the
 * calling component rather than inferred from test titles
 * or process arguments.
 */
export interface ConfigurationInitializationOptions {
    readonly operationScope: OperationScope;
    readonly explicit?: RawExecutionParameters;
    readonly environment?: NodeJS.ProcessEnv;
    readonly requirements: ParameterResolutionRequirements;
}

/**
 * Inputs required to initialize an independent execution.
 */
export interface ExecutionInitializationOptions {
    readonly projectRoot: string;
    readonly configuration: ConfigurationContext;
    readonly requirements: ParameterResolutionRequirements;
    readonly identity?: RunIdentity;
}

/**
 * Collect supported execution parameters from the
 * supplied process environment.
 *
 * Unrelated environment variables and credentials
 * are not included in the requested parameter snapshot.
 *
 * Normalization and validation remain the responsibility
 * of the parameter resolution layer.
 */
export function collectEnvironmentParameters(
    environment: NodeJS.ProcessEnv,
    hierarchy = hierarchyConfig
): RawExecutionParameters {
    const hierarchyValues = Object.fromEntries(
        hierarchy.levels.map(({ name }) => [name, environment[name.toUpperCase()]])
    );
    return Object.freeze({
        ...hierarchyValues,
        environment: environment.ENVIRONMENT,
        browser: environment.BROWSER,
        mode: environment.EXECUTION_MODE,
        approach: environment.APPROACH,
        generateData: environment.GENERATE_DATA,
        dataMode: environment.DATA_MODE,
        repeat: environment.REPEAT
    });
}

/**
 * Collect explicit and environment-based execution inputs.
 *
 * Parameter precedence remains owned by the
 * consolidated parameter resolver.
 */
export function collectExecutionInputs(
    explicit: RawExecutionParameters,
    environment: NodeJS.ProcessEnv
): ExecutionParameterInputs {
    return Object.freeze({
        explicit: Object.freeze({
            ...explicit
        }),
        environment: collectEnvironmentParameters(environment)
    });
}

/**
 * Initialize an independent execution from the existing
 * configuration context.
 *
 * Execution requires strict parameter validation.
 * Discovery permits the approved browser fallback.
 * The candidate context is not published until
 * successful artifact directory reservation.
 */
export function initializeExecution(options: ExecutionInitializationOptions): RunContext {
    return createRunContext({
        projectRoot: options.projectRoot,
        operationScope: options.configuration.operationScope,
        inputs: options.configuration.requestedParameters,
        requirements: options.requirements,
        identity: options.identity,
        allowDiscoveryBrowserFallback:
            options.configuration.resolvedParameters.mode.value === "discovery"
    });
}

/**
 * Initialize configuration for native Playwright discovery.
 *
 * No execution identity or run-specific artifact paths
 * are generated during configuration initialization.
 */
export function initializeConfiguration(
    options: ConfigurationInitializationOptions
): ConfigurationContext {
    const environment = options.environment ?? process.env;

    const inputs = collectExecutionInputs(options.explicit ?? {}, environment);

    const context = createConfigurationContext({
        operationScope: options.operationScope,
        inputs,
        requirements: options.requirements,
        allowDiscoveryBrowserFallback: true
    });

    const inherited = readScopedConfigurationContext(options.operationScope, environment);

    if (
        inherited !== undefined &&
        isDeepStrictEqual(inherited, JSON.parse(JSON.stringify(context)))
    ) {
        return inherited;
    }

    publishConfigurationContext(context, environment);

    return context;
}

/**
 * Reject execution when discovery mode is selected.
 *
 * Native Playwright listing remains responsible
 * for discovery without test execution.
 */
export function validateExecutionMode(configuration: ConfigurationContext): void {
    if (configuration.resolvedParameters.mode.value === "discovery") {
        throw new FrameworkError({
            category: "validation",
            code: "DISCOVERY_MODE_EXECUTION_NOT_ALLOWED",
            message: "Discovery mode requires native Playwright listing (--list)."
        });
    }
}
