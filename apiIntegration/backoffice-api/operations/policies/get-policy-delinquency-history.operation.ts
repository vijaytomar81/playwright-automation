import type { APIRequestContext, APIResponse } from "@playwright/test";

import type { ResolvedEndpointOperation } from "@api/auth/endpoint.types";
import type { BackOfficeOperationContext } from "../../core/backoffice-api.types";
import { sendBackofficeRequest } from "../../core/backoffice-request";
import { getSupportPortalApiPrefix } from "../support-portal-routes.config";

export const GET_POLICY_DELINQUENCY_HISTORY_OPERATION_ID = "getPolicyDelinquencyHistory";

export function getPolicyDelinquencyHistory(
    request: APIRequestContext,
    operation: ResolvedEndpointOperation,
    parameters: BackOfficeOperationContext & { readonly policyNumber: string }
): Promise<APIResponse> {
    return sendBackofficeRequest(
        request,
        operation,
        `${getSupportPortalApiPrefix(parameters.business)}/1.0.0/policies/{policyNumber}/getDelinquencyHistoryByPolicyNumber`,
        parameters.environment,
        parameters.bearerToken,
        "GET",
        { policyNumber: parameters.policyNumber }
    );
}
