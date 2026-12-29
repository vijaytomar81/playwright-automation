import path from "node:path";
import type { APIResponse } from "@playwright/test";

import { discoveryConfig } from "@config/execution/discovery.config";
import { ENVIRONMENT_NAMES } from "@config/execution/environment.config";
import {
    findDiscoveryDirectory,
    resolveDiscoveryDirectories
} from "@framework/execution/discovery/execution-registry";
import { test as executionTest } from "@framework/execution/fixtures/execution.fixture";

import { CLAIMS_API_OPERATION_AUTH } from "./operation-auth.config";
import { CREATE_CLAIM_OPERATION_ID } from "./operations/create-claim.operation";
import { createClaim as createClaimRequest } from "./operations/create-claim.operation";
import { FULL_POLICY_LOOKUP_OPERATION_ID } from "./operations/full-policy-lookup.operation";
import { fullPolicyLookup as getFullPolicyLookup } from "./operations/full-policy-lookup.operation";
import { UPDATE_CLAIM_OPERATION_ID } from "./operations/update-claim.operation";
import { updateClaim as updateClaimRequest } from "./operations/update-claim.operation";

import type { EnvironmentName } from "@config/execution/environment.config";
import type { ClaimsCreateRequestData } from "./operations/create-claim.operation";
import type { ClaimsEnvironment } from "./core/claims.types";
import type { ClaimsUpdateRequestData, FullPolicyLookupRequestData } from "./core/claims.types";

export interface ClaimsFixtures {
    readonly claimsEnvironment: ClaimsEnvironment;
    readonly createClaim: (requestData: ClaimsCreateRequestData) => Promise<APIResponse>;
    readonly updateClaim: (requestData: ClaimsUpdateRequestData) => Promise<APIResponse>;
    readonly fullPolicyLookup: (requestData: FullPolicyLookupRequestData) => Promise<APIResponse>;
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
        const hierarchy =
            directory?.hierarchy ??
            Object.fromEntries(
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
        await use((requestData) =>
            createClaimRequest(
                request,
                claimsEnvironment,
                requestData,
                CLAIMS_API_OPERATION_AUTH[CREATE_CLAIM_OPERATION_ID]
            )
        );
    },
    updateClaim: async ({ request, claimsEnvironment }, use) => {
        await use((requestData) =>
            updateClaimRequest(
                request,
                claimsEnvironment,
                requestData,
                CLAIMS_API_OPERATION_AUTH[UPDATE_CLAIM_OPERATION_ID]
            )
        );
    },
    fullPolicyLookup: async ({ request, claimsEnvironment }, use) => {
        await use((requestData) =>
            getFullPolicyLookup(
                request,
                claimsEnvironment,
                requestData,
                CLAIMS_API_OPERATION_AUTH[FULL_POLICY_LOOKUP_OPERATION_ID]
            )
        );
    }
});

export { expect } from "@framework/execution/fixtures/execution.fixture";
