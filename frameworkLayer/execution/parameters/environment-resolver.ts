import type { EnvironmentConfiguration } from "@config/execution/execution.types";

import { FrameworkError } from "../errors/framework-error";

import { findCanonicalValue, resolveParameterInput } from "./parameter-utils";

import type { ResolvedParameter } from "./parameter.types";

/**
 * Environment resolution input contract.
 */
export interface EnvironmentResolutionOptions {
    readonly explicit?: string;
    readonly environment?: string;
    readonly configuration: EnvironmentConfiguration;
    readonly environmentRequired: boolean;
}

/**
 * Resolve the requested execution environment.
 *
 * Explicit input takes precedence over environment variables.
 * Environment values are normalized against configured names.
 * No default environment or silent fallback is permitted.
 */
export function resolveEnvironment(
    options: EnvironmentResolutionOptions
): ResolvedParameter<string> | undefined {
    const input = resolveParameterInput(options.explicit, options.environment);

    const supportedEnvironments = Object.keys(options.configuration);

    if (input === undefined) {
        if (options.environmentRequired) {
            throw new FrameworkError({
                category: "validation",
                code: "MISSING_ENVIRONMENT",
                message: "An execution environment must be specified.",
                details: {
                    supportedEnvironments: supportedEnvironments.join(", ")
                }
            });
        }

        return undefined;
    }

    const canonical = findCanonicalValue(input.value, supportedEnvironments);

    if (canonical === undefined) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_ENVIRONMENT",
            message:
                "Invalid execution environment. " +
                `Supported environments: ${supportedEnvironments.join(", ")}.`,
            details: {
                source: input.source,
                supportedEnvironments: supportedEnvironments.join(", ")
            }
        });
    }

    return Object.freeze({
        value: canonical,
        source: input.source
    });
}
