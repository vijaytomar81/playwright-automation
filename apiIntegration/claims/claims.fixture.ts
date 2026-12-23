import path from "node:path";

import { discoveryConfig } from "@config/execution/discovery.config";
import { ENVIRONMENT_NAMES } from "@config/execution/environment.config";
import {
    findDiscoveryDirectory,
    resolveDiscoveryDirectories
} from "@framework/execution/discovery/execution-registry";
import { test as executionTest } from "@framework/execution/fixtures/execution.fixture";

import { createClaim as createClaimRequest } from "./helpers/create-claim.helper";
import { fullPolicyLookup as getFullPolicyLookup } from "./helpers/full-policy-lookup.helper";
import { updateClaim as updateClaimRequest } from "./helpers/update-claim.helper";

import type { EnvironmentName } from "@config/execution/environment.config";
import type { ClaimsCreateRequestData } from "./helpers/create-claim.helper";
import type { ClaimsEnvironment } from "./core/claims.types";
import type { ClaimsUpdateRequestData, FullPolicyLookupRequestData } from "./core/claims.types";

export interface ClaimsFixtures {
    readonly claimsEnvironment: ClaimsEnvironment;
    readonly createClaim: (
        requestData: ClaimsCreateRequestData
    ) => ReturnType<typeof createClaimRequest>;
    readonly updateClaim: (
        requestData: ClaimsUpdateRequestData
    ) => ReturnType<typeof updateClaimRequest>;
    readonly fullPolicyLookup: (
        requestData: FullPolicyLookupRequestData
    ) => ReturnType<typeof getFullPolicyLookup>;
}

export const test = executionTest.extend<ClaimsFixtures>({
    claimsEnvironment: async ({ runContext }, use, testInfo) => {
        const environmentValue = runContext.resolvedParameters.environment?.value;
        if (!environmentValue || !ENVIRONMENT_NAMES.includes(environmentValue as EnvironmentName)) {
            throw new Error("Claims tests require a valid selected execution environment.");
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
        const relativeFile = path
            .relative(testInfo.config.rootDir, testInfo.file)
            .split(path.sep)
            .join("/");
        const directory = findDiscoveryDirectory(relativeFile, directories);
        const hierarchy = directory?.hierarchy ?? Object.fromEntries(
            Object.entries(runContext.resolvedParameters.hierarchy.parameters).flatMap(
                ([level, parameter]) => (parameter ? [[level, parameter.value]] : [])
            )
        );
        if (!hierarchy.business || !hierarchy.brand) {
            throw new Error(
                "Claims tests outside automationLayer require BUSINESS and BRAND execution parameters."
            );
        }

        await use({
            environment: environmentValue as EnvironmentName,
            hierarchy
        });
    },
    createClaim: async ({ request, claimsEnvironment }, use) => {
        await use((requestData) => createClaimRequest(request, claimsEnvironment, requestData));
    },
    updateClaim: async ({ request, claimsEnvironment }, use) => {
        await use((requestData) => updateClaimRequest(request, claimsEnvironment, requestData));
    },
    fullPolicyLookup: async ({ request, claimsEnvironment }, use) => {
        await use((requestData) => getFullPolicyLookup(request, claimsEnvironment, requestData));
    }
});

export { expect } from "@framework/execution/fixtures/execution.fixture";
