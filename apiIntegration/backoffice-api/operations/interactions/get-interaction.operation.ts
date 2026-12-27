import type { APIRequestContext, APIResponse } from "@playwright/test";

import type { ResolvedEndpointOperation } from "@api/auth/endpoint.types";
import type { BackOfficeOperationContext } from "../../core/backoffice-api.types";
import { sendBackofficeRequest } from "../../core/backoffice-request";
import { getSupportPortalApiPrefix } from "../support-portal-routes.config";

export const GET_INTERACTION_OPERATION_ID = "getInteraction";

export function getInteraction(
    request: APIRequestContext,
    operation: ResolvedEndpointOperation,
    parameters: BackOfficeOperationContext & { readonly interactionId: string }
): Promise<APIResponse> {
    return sendBackofficeRequest(
        request,
        operation,
        `${getSupportPortalApiPrefix(parameters.business)}/1.0.0/interactions/{interactionId}`,
        parameters.environment,
        parameters.bearerToken,
        "GET",
        { interactionId: parameters.interactionId }
    );
}
