import { endpointRegistry } from "@config/environment";
import { hierarchyConfig } from "@config/execution/hierarchy.config";

import { buildHierarchyCombinations } from "../parameters/hierarchy-resolver";
import { FrameworkError } from "../errors/framework-error";

import type {
    ApplicationSystem,
    EndpointHierarchyScope,
    EndpointMapping,
    EndpointRegistry,
    EndpointRequest,
    EndpointTarget
} from "@config/environment/endpoint.types";
import type { ActiveMqQueueKey } from "@config/environment/active-mq-queues.config";
import type { HierarchyConfiguration } from "@config/execution/execution.types";

function configurationError(code: string, message: string, request: EndpointRequest): never {
    throw new FrameworkError({
        category: "configuration",
        code,
        message,
        details: {
            environment: request.environment,
            application: request.application,
            hierarchy: Object.entries(request.hierarchy)
                .map(([level, value]) => `${level}=${value}`)
                .join(", ")
        }
    });
}

function isScopeMatch(scope: EndpointHierarchyScope, hierarchy: EndpointHierarchyScope): boolean {
    return Object.entries(scope).every(([level, value]) => hierarchy[level] === value);
}

function validateHierarchyRequest(
    request: EndpointRequest,
    configuration: HierarchyConfiguration
): void {
    const combinations = buildHierarchyCombinations(configuration);
    const matchingCombinations = combinations.filter((combination) =>
        Object.entries(request.hierarchy).every(([level, value]) => combination[level] === value)
    );

    if (matchingCombinations.length === 0) {
        configurationError(
            "INVALID_ENDPOINT_HIERARCHY",
            "The endpoint request must match at least one configured business hierarchy combination.",
            request
        );
    }
}

function validateMapping(
    mapping: EndpointMapping,
    request: EndpointRequest,
    configuration: HierarchyConfiguration
): void {
    const levels = new Set(configuration.levels.map(({ name }) => name));
    const entries = Object.entries(mapping.scope);
    const combinations = buildHierarchyCombinations(configuration);

    if (
        entries.length === 0 ||
        entries.some(([level]) => !levels.has(level)) ||
        !combinations.some((combination) => isScopeMatch(mapping.scope, combination))
    ) {
        configurationError(
            "INVALID_ENDPOINT_MAPPING",
            "An endpoint mapping must use configured hierarchy levels and values.",
            request
        );
    }

    let parsedUrl: URL;
    try {
        parsedUrl = new URL(mapping.target.url);
    } catch {
        configurationError(
            "INVALID_ENDPOINT_URL",
            "A configured endpoint URL must be an absolute URL.",
            request
        );
    }

    if (parsedUrl.username || parsedUrl.password) {
        configurationError(
            "INVALID_ENDPOINT_URL",
            "Credentials must be referenced through a credential profile, not embedded in an endpoint URL.",
            request
        );
    }

    for (const [operationName, operationTarget] of Object.entries(
        mapping.target.operations ?? {}
    )) {
        try {
            const operationUrl = new URL(operationTarget.url);
            if (operationUrl.username || operationUrl.password) {
                throw new Error("Operation URLs cannot contain credentials.");
            }
        } catch {
            configurationError(
                "INVALID_ENDPOINT_OPERATION_URL",
                `The configured URL for endpoint operation '${operationName}' must be an absolute URL without embedded credentials.`,
                request
            );
        }
    }

    for (const journeyPath of Object.values(mapping.target.journeys ?? {})) {
        try {
            if (!journeyPath.startsWith("/") || journeyPath.startsWith("//")) {
                throw new Error("Journey paths must be root-relative paths.");
            }
            const parsedJourneyUrl = new URL(journeyPath, mapping.target.url);
            if (parsedJourneyUrl.search || parsedJourneyUrl.hash) {
                throw new Error("Journey paths must not contain query strings or fragments.");
            }
        } catch {
            configurationError(
                "INVALID_ENDPOINT_JOURNEY_URL",
                "A configured journey route must be a root-relative path without query or fragment data.",
                request
            );
        }
    }
}

/** Resolve the most specific configured target for one canonical hierarchy. */
export function resolveEndpoint(
    request: EndpointRequest,
    registry: EndpointRegistry = endpointRegistry,
    configuration: HierarchyConfiguration = hierarchyConfig
): EndpointTarget {
    validateHierarchyRequest(request, configuration);

    const mappings = registry[request.environment].applications[request.application];

    if (!mappings || mappings.length === 0) {
        configurationError(
            "MISSING_ENDPOINT_MAPPING",
            "No endpoint mappings are configured for the requested application and environment.",
            request
        );
    }

    for (const mapping of mappings) validateMapping(mapping, request, configuration);

    const matching = mappings.filter((mapping) => isScopeMatch(mapping.scope, request.hierarchy));

    if (matching.length === 0) {
        configurationError(
            "MISSING_ENDPOINT_MAPPING",
            "No endpoint mapping applies to the requested hierarchy.",
            request
        );
    }

    const maximumSpecificity = Math.max(...matching.map(({ scope }) => Object.keys(scope).length));
    const mostSpecific = matching.filter(
        ({ scope }) => Object.keys(scope).length === maximumSpecificity
    );

    if (mostSpecific.length !== 1) {
        configurationError(
            "AMBIGUOUS_ENDPOINT_MAPPING",
            "More than one endpoint mapping applies at the same hierarchy level.",
            request
        );
    }

    return mostSpecific[0].target;
}

/** Resolve a configured root-relative journey path against its endpoint base URL. */
export function resolveEndpointJourney(target: EndpointTarget, journey: string): string {
    const journeyPath = target.journeys?.[journey];
    if (journeyPath === undefined) {
        throw new FrameworkError({
            category: "configuration",
            code: "MISSING_ENDPOINT_JOURNEY",
            message: "The requested journey route is not configured.",
            details: { journey }
        });
    }

    return new URL(journeyPath, target.url).toString();
}

/** Resolve a configured queue to its ActiveMQ send endpoint. */
export function resolveActiveMqQueueUrl(target: EndpointTarget, queue: ActiveMqQueueKey): string {
    const destination = target.queues?.find(({ key }) => key === queue);
    if (destination === undefined) {
        throw new FrameworkError({
            category: "configuration",
            code: "MISSING_ACTIVE_MQ_QUEUE_MAPPING",
            message:
                "The requested ActiveMQ queue is not configured for this endpoint and hierarchy.",
            details: { queue }
        });
    }

    const url = new URL("/send.jsp", target.url);
    url.searchParams.set("JMSDestination", destination.name);
    url.searchParams.set("JMSDestinationType", destination.type);
    return url.toString();
}

/** Validate every configured endpoint mapping for one selected environment. */
export function validateEnvironmentEndpoints(
    environment: EndpointRequest["environment"],
    registry: EndpointRegistry = endpointRegistry,
    configuration: HierarchyConfiguration = hierarchyConfig
): void {
    const environmentMappings = registry[environment].applications;
    const combinations = buildHierarchyCombinations(configuration);

    for (const [applicationName, mappings] of Object.entries(environmentMappings)) {
        const application = applicationName as ApplicationSystem;

        for (const mapping of mappings) {
            validateMapping(
                mapping,
                { environment, application, hierarchy: mapping.scope },
                configuration
            );
        }

        for (const hierarchy of combinations) {
            const matching = mappings.filter((mapping) => isScopeMatch(mapping.scope, hierarchy));
            if (matching.length < 2) continue;

            const maximumSpecificity = Math.max(
                ...matching.map(({ scope }) => Object.keys(scope).length)
            );
            const mostSpecific = matching.filter(
                ({ scope }) => Object.keys(scope).length === maximumSpecificity
            );

            if (mostSpecific.length > 1) {
                configurationError(
                    "AMBIGUOUS_ENDPOINT_MAPPING",
                    "More than one endpoint mapping applies at the same hierarchy level.",
                    { environment, application, hierarchy }
                );
            }
        }
    }
}
