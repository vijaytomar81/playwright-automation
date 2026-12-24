import { ENVIRONMENT_NAMES } from "@config/execution/environment.config";

import { demoEndpointConfiguration } from "./demo";
import { devEndpointConfiguration } from "./dev";
import { nftEndpointConfiguration } from "./nft";
import { localhostEndpointConfiguration } from "./localhost";
import { testEndpointConfiguration } from "./test";
import { uatEndpointConfiguration } from "./uat";

import type {
    EndpointMapping,
    EndpointRegistry,
    EnvironmentEndpointConfiguration
} from "./endpoint.types";

function freezeMapping(mapping: EndpointMapping): EndpointMapping {
    return Object.freeze({
        scope: Object.freeze({ ...mapping.scope }),
        target: Object.freeze({
            ...mapping.target,
            operations: mapping.target.operations
                ? Object.freeze(
                      Object.fromEntries(
                          Object.entries(mapping.target.operations).map(([name, operation]) => [
                              name,
                              Object.freeze({
                                  ...operation,
                                  credentials: operation.credentials
                                      ? Object.freeze({ ...operation.credentials })
                                      : undefined
                              })
                          ])
                      )
                  )
                : undefined,
            credentials: mapping.target.credentials
                ? Object.freeze({ ...mapping.target.credentials })
                : undefined,
            journeys: mapping.target.journeys
                ? Object.freeze({ ...mapping.target.journeys })
                : undefined,
            queues: mapping.target.queues ? Object.freeze([...mapping.target.queues]) : undefined
        })
    });
}

function freezeEnvironmentConfiguration(
    configuration: EnvironmentEndpointConfiguration
): EnvironmentEndpointConfiguration {
    const applications = Object.fromEntries(
        Object.entries(configuration.applications).map(([system, mappings]) => [
            system,
            Object.freeze(mappings.map(freezeMapping))
        ])
    ) as EnvironmentEndpointConfiguration["applications"];

    return Object.freeze({
        applications: Object.freeze(applications)
    });
}

const environmentConfigurations = {
    DEV: devEndpointConfiguration,
    TEST: testEndpointConfiguration,
    UAT: uatEndpointConfiguration,
    DEMO: demoEndpointConfiguration,
    NFT: nftEndpointConfiguration,
    LOCALHOST: localhostEndpointConfiguration
} satisfies EndpointRegistry;

/** Environment-first endpoint registry; entries never fall back across environments. */
export const endpointRegistry: EndpointRegistry = Object.freeze(
    Object.fromEntries(
        ENVIRONMENT_NAMES.map((environment) => [
            environment,
            freezeEnvironmentConfiguration(environmentConfigurations[environment])
        ])
    ) as EndpointRegistry
);

/** Global diagnostic output policy for environment configuration. */
export const environmentLoggingConfig = Object.freeze({
    showEnvironmentDetails: false
});
