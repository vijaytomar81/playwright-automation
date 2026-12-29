import { ENVIRONMENT_NAMES, type EnvironmentName } from "@config/execution/environment.config";
import { endpointRegistry, environmentLoggingConfig } from "@config/environment";
import { APPLICATION_SYSTEMS } from "@config/environment/endpoint-registry.types";

import { FrameworkError } from "../errors/framework-error";
import { validateEnvironmentEndpoints } from "./endpoint-resolver";

function safeUrl(url: string): string {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`;
}

function formatEnvironmentDetails(environment: EnvironmentName): string {
    const systems = endpointRegistry[environment].applications;
    const details = Object.fromEntries(
        APPLICATION_SYSTEMS.map((system) => [
            system,
            (systems[system] ?? []).map(({ scope, target }) => ({
                scope,
                url: target.url ? safeUrl(target.url) : undefined,
                urls: target.urls
                    ? Object.fromEntries(
                          Object.entries(target.urls).map(([name, url]) => [name, safeUrl(url)])
                      )
                    : undefined,
                journeys: target.journeys,
                credentials: target.credentials,
                credentialProfiles: target.credentialProfiles
            }))
        ])
    );

    return JSON.stringify(details, null, 2);
}

/** Load and validate the selected immutable endpoint configuration before execution. */
export function loadEnvironmentDetails(environment: string): void {
    const selectedEnvironment = ENVIRONMENT_NAMES.find((name) => name === environment);

    if (selectedEnvironment === undefined) {
        throw new FrameworkError({
            category: "configuration",
            code: "UNSUPPORTED_ENVIRONMENT_DETAILS",
            message: "The resolved environment does not have endpoint configuration."
        });
    }

    console.log(`Loading ${selectedEnvironment} environment details...`);

    try {
        validateEnvironmentEndpoints(selectedEnvironment);

        if (environmentLoggingConfig.showEnvironmentDetails) {
            console.log(
                `${selectedEnvironment} environment details:\n${formatEnvironmentDetails(selectedEnvironment)}`
            );
        }

        console.log(`${selectedEnvironment} environment details loaded...`);
    } catch (cause) {
        console.error(`Failed to load ${selectedEnvironment} environment details.`);
        throw cause;
    }
}
