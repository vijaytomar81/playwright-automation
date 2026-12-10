import type { OperationScope } from "@config/execution/execution.types";

import { FrameworkError } from "../errors/framework-error";

import { isConfigurationContext, isRunContext } from "./context-validation";

import type { ConfigurationContext, RunContext } from "./context.types";

/**
 * Internal environment variable used for run context
 * propagation between native Playwright processes.
 */
const RUN_CONTEXT_ENVIRONMENT_KEY = "FRAMEWORK_RUN_CONTEXT";

const CONFIGURATION_CONTEXT_ENVIRONMENT_KEY = "FRAMEWORK_CONFIGURATION_CONTEXT";

/**
 * Recursively freeze a deserialized context.
 *
 * Run context contains serializable configuration
 * values rather than mutable runtime resources.
 */
function freezeContext<T>(value: T): T {
    if (value !== null && typeof value === "object") {
        for (const child of Object.values(value)) {
            freezeContext(child);
        }

        Object.freeze(value);
    }

    return value;
}

/**
 * Serialize an immutable run context for process propagation.
 */
export function serializeRunContext(context: RunContext): string {
    return JSON.stringify(context);
}

/**
 * Restore a propagated run context and its runtime
 * immutability.
 */
export function deserializeRunContext(serialized: string): RunContext {
    let parsed: unknown;

    try {
        parsed = JSON.parse(serialized) as unknown;
    } catch (cause) {
        throw new FrameworkError({
            category: "initialization",
            code: "INVALID_SERIALIZED_RUN_CONTEXT",
            message: "Unable to deserialize the propagated run context.",
            cause
        });
    }

    if (!isRunContext(parsed)) {
        throw new FrameworkError({
            category: "initialization",
            code: "INVALID_PROPAGATED_RUN_CONTEXT",
            message: "The propagated run context has an invalid structure."
        });
    }

    return freezeContext(parsed);
}

/**
 * Publish the authoritative run context for subsequently
 * created child processes.
 *
 * An injectable environment supports isolated verification
 * without modifying the actual process environment.
 */
export function publishRunContext(
    context: RunContext,
    environment: NodeJS.ProcessEnv = process.env
): void {
    environment[RUN_CONTEXT_ENVIRONMENT_KEY] = serializeRunContext(context);
}

/**
 * Read the inherited run context, if available.
 *
 * Absence remains distinct from malformed context.
 */
export function readRunContext(
    environment: NodeJS.ProcessEnv = process.env
): RunContext | undefined {
    const serialized = environment[RUN_CONTEXT_ENVIRONMENT_KEY];

    if (serialized === undefined) {
        return undefined;
    }

    return deserializeRunContext(serialized);
}

/**
 * Retrieve the inherited run context when its presence
 * is mandatory for the current execution operation.
 */
export function requireRunContext(environment: NodeJS.ProcessEnv = process.env): RunContext {
    const context = readRunContext(environment);

    if (context === undefined) {
        throw new FrameworkError({
            category: "initialization",
            code: "MISSING_RUN_CONTEXT",
            message: "The required execution run context is unavailable."
        });
    }

    return context;
}

/**
 * Remove the propagated context from the supplied
 * process environment.
 *
 * Lifecycle coordination owns the timing of cleanup.
 */
export function clearRunContext(environment: NodeJS.ProcessEnv = process.env): void {
    delete environment[RUN_CONTEXT_ENVIRONMENT_KEY];
}

/**
 * Publish immutable configuration for native child processes.
 */
export function publishConfigurationContext(
    context: ConfigurationContext,
    environment: NodeJS.ProcessEnv = process.env
): void {
    environment[CONFIGURATION_CONTEXT_ENVIRONMENT_KEY] = JSON.stringify(context);
}

/**
 * Restore and validate inherited configuration.
 */
export function readConfigurationContext(
    environment: NodeJS.ProcessEnv = process.env
): ConfigurationContext | undefined {
    const serialized = environment[CONFIGURATION_CONTEXT_ENVIRONMENT_KEY];

    if (serialized === undefined) {
        return undefined;
    }

    let parsed: unknown;

    try {
        parsed = JSON.parse(serialized) as unknown;
    } catch (cause) {
        throw new FrameworkError({
            category: "initialization",
            code: "INVALID_SERIALIZED_CONFIGURATION_CONTEXT",
            message: "Unable to deserialize configuration context.",
            cause
        });
    }

    if (!isConfigurationContext(parsed)) {
        throw new FrameworkError({
            category: "initialization",
            code: "INVALID_PROPAGATED_CONFIGURATION_CONTEXT",
            message: "The propagated configuration context is invalid."
        });
    }

    return freezeContext(parsed);
}

/**
 * Retrieve configuration when required by native discovery.
 */
export function requireConfigurationContext(
    environment: NodeJS.ProcessEnv = process.env
): ConfigurationContext {
    const context = readConfigurationContext(environment);

    if (context === undefined) {
        throw new FrameworkError({
            category: "initialization",
            code: "MISSING_CONFIGURATION_CONTEXT",
            message: "The required configuration context is unavailable."
        });
    }

    return context;
}

/**
 * Retrieve inherited configuration only when it belongs
 * to the requested native operation scope.
 */
export function readScopedConfigurationContext(
    operationScope: OperationScope,
    environment: NodeJS.ProcessEnv = process.env
): ConfigurationContext | undefined {
    const context = readConfigurationContext(environment);

    return context?.operationScope === operationScope ? context : undefined;
}

/**
 * Remove propagated configuration from the supplied
 * process environment.
 */
export function clearConfigurationContext(environment: NodeJS.ProcessEnv = process.env): void {
    delete environment[CONFIGURATION_CONTEXT_ENVIRONMENT_KEY];
}
