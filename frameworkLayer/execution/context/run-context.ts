import type { OperationScope } from "@config/execution/execution.types";

import { resolveArtifactPaths } from "../artifacts/artifact-paths";

import { resolveParameters } from "../parameters/parameter-resolver";

import type {
    ExecutionParameterInputs,
    ParameterResolutionRequirements
} from "../parameters/parameter.types";

import type { ConfigurationContext, RunContext, RunIdentity } from "./context.types";

/**
 * Inputs required to construct an independent run context.
 */
export interface ConfigurationContextOptions {
    readonly operationScope: OperationScope;
    readonly inputs: ExecutionParameterInputs;
    readonly requirements: ParameterResolutionRequirements;

    /**
     * Permit provisional browser resolution during
     * native discovery-time initialization.
     *
     * Strict execution validation remains mandatory
     * before test bodies execute.
     */
    readonly allowDiscoveryBrowserFallback?: boolean;
}

/**
 * Inputs required to construct an independent execution context.
 */
export interface RunContextOptions extends ConfigurationContextOptions {
    readonly projectRoot: string;
}

/**
 * Format a local timestamp using portable filesystem
 * characters and millisecond precision.
 */
function formatLocalTimestamp(date: Date): string {
    const pad = (value: number, length = 2): string => String(value).padStart(length, "0");

    const calendarDate =
        pad(date.getFullYear(), 4) + pad(date.getMonth() + 1) + pad(date.getDate());

    const clockTime = pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds());

    return [calendarDate, clockTime, pad(date.getMilliseconds(), 3)].join("_");
}

/**
 * Generate a business-readable candidate run identity.
 *
 * Atomic directory reservation owns collision handling.
 * The authoritative start time remains an ISO timestamp.
 */
export function createRunIdentity(
    configuration: ConfigurationContext,
    startedAt: Date = new Date()
): RunIdentity {
    const { parameters } = configuration.resolvedParameters.hierarchy;

    const business = parameters.business?.value;
    const brand = parameters.brand?.value;
    const product = parameters.product?.value ?? "ALL";
    const channel = parameters.channel?.value ?? "ALL";

    const hierarchySegments = [
        brand ?? business ?? "Business",
        ...(brand === undefined ? ["ALL"] : []),
        product,
        channel
    ];

    const uniqueHierarchySegments = hierarchySegments.filter(
        (segment, index, segments) => segment !== "ALL" || segments.indexOf("ALL") === index
    );

    const scope =
        configuration.operationScope === "framework"
            ? "Framework"
            : uniqueHierarchySegments.join("_");

    return Object.freeze({
        runId: [scope, formatLocalTimestamp(startedAt)].join("_"),
        startedAt: startedAt.toISOString()
    });
}

/**
 * Preserve an immutable snapshot of the requested inputs.
 *
 * Caller-owned input objects remain unchanged.
 */
function snapshotRequestedParameters(inputs: ExecutionParameterInputs): ExecutionParameterInputs {
    return Object.freeze({
        explicit: Object.freeze({
            ...inputs.explicit
        }),
        environment: Object.freeze({
            ...inputs.environment
        })
    });
}

/**
 * Resolve immutable configuration for native Playwright
 * configuration and discovery.
 *
 * No execution identity or artifact paths are created.
 */
export function createConfigurationContext(
    options: ConfigurationContextOptions
): ConfigurationContext {
    const requestedParameters = snapshotRequestedParameters(options.inputs);

    const resolvedParameters = resolveParameters({
        inputs: requestedParameters,
        requirements: options.requirements,
        allowDiscoveryBrowserFallback: options.allowDiscoveryBrowserFallback
    });

    return Object.freeze({
        operationScope: options.operationScope,
        requestedParameters,
        resolvedParameters
    });
}

/**
 * Construct an independent immutable execution context.
 *
 * This operation does not create directories or
 * initialize native Playwright resources.
 */
export function createRunContext(options: RunContextOptions): RunContext {
    const configuration = createConfigurationContext(options);

    const identity = createRunIdentity(configuration);

    const artifacts = resolveArtifactPaths({
        projectRoot: options.projectRoot,
        runId: identity.runId
    });

    return Object.freeze({
        ...configuration,
        identity,
        artifacts
    });
}
