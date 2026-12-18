import path from "node:path";
import { isDeepStrictEqual } from "node:util";

import { hierarchyConfig } from "@config/execution/hierarchy.config";
import { reportingConfig } from "@config/execution/reporting.config";
import { OPERATION_SCOPES } from "@config/execution/execution.types";

import type { OperationScope } from "@config/execution/execution.types";

import { resolveArtifactPaths } from "../artifacts/artifact-paths";

import { createRunIdentity } from "./run-context";

import {
    automationDiscoveryRequirements,
    frameworkRequirements,
    resolveParameters
} from "../parameters/parameter-resolver";

import type {
    ExecutionParameterInputs,
    RawExecutionParameters
} from "../parameters/parameter.types";

import type { ConfigurationContext, RunContext } from "./context.types";

/**
 * Supported raw execution parameter names.
 */
const supportedParameterNames = new Set<string>([
    ...hierarchyConfig.levels.map(({ name }) => name),
    "environment",
    "browser",
    "mode",
    "approach",
    "generateData",
    "dataMode",
    "repeat"
]);

/**
 * Distinguish serializable records from arrays and
 * primitive values.
 */
function isOperationScope(value: unknown): value is OperationScope {
    return OPERATION_SCOPES.some((scope) => scope === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Validate execution identity against the authoritative
 * naming convention and resolved configuration.
 */
function isRunIdentity(value: unknown, configuration: ConfigurationContext): boolean {
    if (
        !isRecord(value) ||
        Object.keys(value).length !== 2 ||
        typeof value.runId !== "string" ||
        typeof value.startedAt !== "string"
    ) {
        return false;
    }

    const startedAt = new Date(value.startedAt);

    if (Number.isNaN(startedAt.getTime()) || startedAt.toISOString() !== value.startedAt) {
        return false;
    }

    const expected = createRunIdentity(configuration, startedAt);

    if (value.runId === expected.runId) {
        return true;
    }

    const prefix = expected.runId + "_";

    if (!value.runId.startsWith(prefix)) {
        return false;
    }

    const suffix = value.runId.slice(prefix.length);
    const collision = Number(suffix);

    return (
        Number.isSafeInteger(collision) &&
        collision > 0 &&
        suffix === String(collision).padStart(3, "0")
    );
}

/**
 * Validate supported raw parameter names and types.
 */
function isRawExecutionParameters(value: unknown): value is RawExecutionParameters {
    return (
        isRecord(value) &&
        Object.entries(value).every(
            ([key, parameter]) => supportedParameterNames.has(key) && typeof parameter === "string"
        )
    );
}

/**
 * Validate the independent requested input sources.
 */
function isExecutionParameterInputs(value: unknown): value is ExecutionParameterInputs {
    return (
        isRecord(value) &&
        Object.keys(value).length === 2 &&
        isRawExecutionParameters(value.explicit) &&
        isRawExecutionParameters(value.environment)
    );
}

/**
 * Compare serializable values without depending on
 * object property order or omitted undefined values.
 */
function matchesSerializedValue(actual: unknown, expected: unknown): boolean {
    const normalizedExpected: unknown = JSON.parse(JSON.stringify(expected));

    return isDeepStrictEqual(actual, normalizedExpected);
}

/**
 * Verify resolved parameters against authoritative
 * configuration without duplicating resolution rules.
 *
 * Discovery fallback remains provisional.
 */
function hasConsistentResolvedParameters(
    operationScope: OperationScope,
    inputs: ExecutionParameterInputs,
    resolved: unknown
): boolean {
    try {
        const expected = resolveParameters({
            inputs,
            requirements:
                operationScope === "automation"
                    ? automationDiscoveryRequirements
                    : frameworkRequirements,
            allowDiscoveryBrowserFallback: true
        });

        return matchesSerializedValue(resolved, expected);
    } catch {
        return false;
    }
}

/**
 * Validate the complete internal artifact path structure.
 *
 * The actual repository root must additionally be
 * verified by the consuming initialization boundary.
 */
function hasConsistentArtifactPaths(artifacts: unknown, runId: string): boolean {
    if (
        !isRecord(artifacts) ||
        typeof artifacts.invocationId !== "string" ||
        typeof artifacts.reportsRoot !== "string" ||
        !path.isAbsolute(artifacts.reportsRoot)
    ) {
        return false;
    }

    try {
        const depth = reportingConfig.reportRoot.split(/[\\/]/).length;
        const reportsRoot = artifacts.reportsRoot;
        let projectRoot: string = reportsRoot;
        for (let index = 0; index < depth; index += 1) projectRoot = path.dirname(projectRoot);
        const expected = resolveArtifactPaths({
            projectRoot,
            runId,
            invocationId: artifacts.invocationId
        });

        return matchesSerializedValue(artifacts, expected);
    } catch {
        return false;
    }
}

/**
 * Validate the complete propagated context against
 * its identity, requested inputs and authoritative
 * configuration.
 */
export function isRunContext(value: unknown): value is RunContext {
    if (
        !isRecord(value) ||
        Object.keys(value).length !== 5 ||
        !isRecord(value.identity) ||
        typeof value.identity.runId !== "string"
    ) {
        return false;
    }

    const configuration = {
        operationScope: value.operationScope,
        requestedParameters: value.requestedParameters,
        resolvedParameters: value.resolvedParameters
    };

    if (!isConfigurationContext(configuration)) {
        return false;
    }

    return (
        isRunIdentity(value.identity, configuration) &&
        hasConsistentArtifactPaths(value.artifacts, value.identity.runId)
    );
}

/**
 * Validate configuration independently of execution identity.
 */
export function isConfigurationContext(value: unknown): value is ConfigurationContext {
    return (
        isRecord(value) &&
        Object.keys(value).length === 3 &&
        isOperationScope(value.operationScope) &&
        isExecutionParameterInputs(value.requestedParameters) &&
        hasConsistentResolvedParameters(
            value.operationScope,
            value.requestedParameters,
            value.resolvedParameters
        )
    );
}
