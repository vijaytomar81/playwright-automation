import path from "node:path";

import { discoveryConfig } from "@config/execution/discovery.config";
import { ENVIRONMENT_NAMES } from "@config/execution/environment.config";
import { application } from "@config/environment/endpoint-registry.types";
import type { ApplicationSystem, EndpointTarget } from "@config/environment/endpoint-registry.types";

import { resolveEndpoint } from "../endpoints/endpoint-resolver";
import { FrameworkError } from "../errors/framework-error";
import { findDiscoveryDirectory, resolveDiscoveryDirectories } from "../discovery/execution-registry";

import { expect, test as base } from "./browser.fixture";

export interface ApplicationEndpoints {
    targetFor(application: ApplicationSystem): EndpointTarget;
    urlFor(application: ApplicationSystem): string;
}

interface ApplicationEndpointFixtures {
    readonly endpoints: ApplicationEndpoints;
}

export const test = base.extend<ApplicationEndpointFixtures>({
    endpoints: async ({ runContext }, use, testInfo) => {
        const selectedEnvironment = runContext.resolvedParameters.environment?.value;
        const environment = ENVIRONMENT_NAMES.find((name) => name === selectedEnvironment);
        if (environment === undefined) {
            throw new FrameworkError({
                category: "configuration",
                code: "MISSING_ENDPOINT_ENVIRONMENT",
                message: "An execution environment is required to resolve application endpoints."
            });
        }

        const approach = runContext.resolvedParameters.approach.value;
        const directories = discoveryConfig.automationRoots.flatMap((root) =>
            resolveDiscoveryDirectories(
                runContext.resolvedParameters.hierarchy,
                approach,
                root,
                discoveryConfig.approachDirectories[approach]
            )
        );
        const sourceFile = path
            .relative(testInfo.config.rootDir, testInfo.file)
            .split(path.sep)
            .join("/");
        const directory = findDiscoveryDirectory(sourceFile, directories);
        if (directory === undefined) {
            throw new FrameworkError({
                category: "discovery",
                code: "MISSING_ENDPOINT_HIERARCHY",
                message: "The current test file does not resolve to a configured hierarchy directory.",
                details: { sourceFile }
            });
        }

        const targetFor = (application: ApplicationSystem): EndpointTarget =>
            resolveEndpoint({
                environment,
                application,
                hierarchy: directory.hierarchy
            });

        const endpoints: ApplicationEndpoints = Object.freeze({
            targetFor,
            urlFor: (application: ApplicationSystem) => {
                const target = targetFor(application);
                if (target.url === undefined) {
                    throw new FrameworkError({
                        category: "configuration",
                        code: "MISSING_APPLICATION_BASE_URL",
                        message: "The selected application has no configured base URL.",
                        details: {
                            environment,
                            application
                        }
                    });
                }
                return target.url;
            }
        });

        await use(endpoints);
    }
});

export { application, expect };
