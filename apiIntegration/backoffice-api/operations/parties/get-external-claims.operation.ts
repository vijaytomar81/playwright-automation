import type { APIRequestContext, APIResponse } from "@playwright/test";

import type { ResolvedEndpointOperation } from "@api/auth/endpoint.types";
import type { BackOfficeOperationContext } from "../../core/backoffice-api.types";
import { sendBackofficeRequest } from "../../core/backoffice-request";

export const GET_EXTERNAL_CLAIMS_OPERATION_ID = "getExternalClaims";

export function getExternalClaims(
    request: APIRequestContext,
    operation: ResolvedEndpointOperation,
    parameters: BackOfficeOperationContext & { readonly userReferenceId: string }
): Promise<APIResponse> {
    return sendBackofficeRequest(
        request,
        operation,
        "sapiens-supportportalapi/1.0.0/parties/{userReferenceId}/externalClaims",
        parameters.environment,
        parameters.bearerToken,
        "GET",
        { userReferenceId: parameters.userReferenceId }
    );
}
