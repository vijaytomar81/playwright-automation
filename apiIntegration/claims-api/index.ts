import type { APIRequestContext, APIResponse } from "@playwright/test";

import { CLAIMS_API_OPERATION_AUTH } from "./operation-auth.config";
import {
    CREATE_CLAIM_OPERATION_ID,
    createClaim as createClaimOperation
} from "./operations/create-claim.operation";
import {
    FULL_POLICY_LOOKUP_OPERATION_ID,
    fullPolicyLookup as fullPolicyLookupOperation
} from "./operations/full-policy-lookup.operation";
import {
    UPDATE_CLAIM_OPERATION_ID,
    updateClaim as updateClaimOperation
} from "./operations/update-claim.operation";

export { ClaimsApiClient } from "./core/claims-api-client";
export { test, expect } from "./claims.fixture";

/** Execute Claims operations with authentication configured in one integration-owned file. */
export function createClaim(
    request: APIRequestContext,
    context: import("./core/claims.types").ClaimsEnvironment,
    requestData: import("./operations/create-claim.operation").ClaimsCreateRequestData,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return createClaimOperation(
        request,
        context,
        requestData,
        CLAIMS_API_OPERATION_AUTH[CREATE_CLAIM_OPERATION_ID],
        environment
    );
}

export function updateClaim(
    request: APIRequestContext,
    context: import("./core/claims.types").ClaimsEnvironment,
    requestData: import("./core/claims.types").ClaimsUpdateRequestData,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return updateClaimOperation(
        request,
        context,
        requestData,
        CLAIMS_API_OPERATION_AUTH[UPDATE_CLAIM_OPERATION_ID],
        environment
    );
}

export function fullPolicyLookup(
    request: APIRequestContext,
    context: import("./core/claims.types").ClaimsEnvironment,
    requestData: import("./core/claims.types").FullPolicyLookupRequestData,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return fullPolicyLookupOperation(
        request,
        context,
        requestData,
        CLAIMS_API_OPERATION_AUTH[FULL_POLICY_LOOKUP_OPERATION_ID],
        environment
    );
}
export {
    formatClaimUpdateTime,
    formatClaimUpdateTimeLocal,
    formatClaimUpdateTimeWithOffset,
    resolveClaimUpdateTime,
    resolveClaimDateTimes
} from "./claimsUtils/claim-date-time.util";
export {
    buildHomeClaimUpdateRequestBody,
    createHomeClaimRequestBody
} from "./builders/home-claim.builder";
export {
    buildMotorClaimUpdateRequestBody,
    createMotorClaimRequestBody
} from "./builders/motor-claim.builder";
export { homeClaimTemplate } from "./templates/home-claim.template";
export { motorClaimTemplate } from "./templates/motor-claim.template";
export { homeClaimCodeMapping } from "./loss-code-mappings/home-claim-code.mapping";
export { motorClaimCodeMapping } from "./loss-code-mappings/motor-claim-code.mapping";
export type {
    ClaimsEnvironment,
    ClaimsDeepPartial,
    ClaimsJsonValue,
    ClaimsRequestBody,
    FullPolicyLookupParameters,
    HomeClaimPerson,
    HomeClaimRequestBody,
    HomeClaimUpdateFields,
    HomeClaimUpdateRequestData,
    MotorClaimDriver,
    MotorClaimPerson,
    MotorClaimRequestBody,
    MotorClaimUpdateFields,
    MotorClaimUpdateRequestData,
    ClaimsUpdateRequestData,
    ClaimsUpdateHttpMethod,
    MotorClaimVehicle,
    MotorFaultRating,
    MotorNcdImpact
} from "./core/claims.types";
export type {
    HomeLossCauseCode,
    HomeLossCircumstanceCode
} from "./loss-code-mappings/home-claim-code.mapping";
export type {
    MotorLossCauseCode,
    MotorLossCircumstanceCode
} from "./loss-code-mappings/motor-claim-code.mapping";
export type { ClaimsCreateRequestData } from "./operations/create-claim.operation";
export type { FullPolicyLookupRequestData } from "./core/claims.types";
export type { HomeClaimOptions } from "./builders/home-claim.builder";
export type { MotorClaimOptions } from "./builders/motor-claim.builder";
