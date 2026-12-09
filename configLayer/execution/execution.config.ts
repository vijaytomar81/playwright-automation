import type { ExecutionConfiguration } from "./execution.types";

/**
 * Authoritative execution configuration and policies.
 *
 * Business hierarchy, environment and browser definitions
 * are maintained in their dedicated configuration files.
 */
export const executionConfig: ExecutionConfiguration = Object.freeze({
    mandatoryHierarchyParameters: Object.freeze({
        business: true,
        brand: true,
        product: false,
        channel: false
    }),

    hierarchyDefaults: Object.freeze({}),

    defaultMode: "execution",
    defaultApproach: "specDriven"
});
