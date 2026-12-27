import type { APIRequestContext, APIResponse } from "@playwright/test";

import type { ResolvedEndpointOperation } from "@api/auth/endpoint.types";
import type {
    BackOfficeOperationContext,
    PartySearchRequest
} from "../../core/backoffice-api.types";
import { sendBackofficeRequest } from "../../core/backoffice-request";
import { getSupportPortalApiPrefix } from "../support-portal-routes.config";

export const SEARCH_PARTY_OPERATION_ID = "searchParty";

export function searchParty(
    request: APIRequestContext,
    operation: ResolvedEndpointOperation,
    parameters: BackOfficeOperationContext & { readonly requestData: PartySearchRequest }
): Promise<APIResponse> {
    return sendBackofficeRequest(
        request,
        operation,
        `${getSupportPortalApiPrefix(parameters.business)}/1.0.0/parties/search`,
        parameters.environment,
        parameters.bearerToken,
        "POST",
        {},
        {
            email: parameters.requestData.email,
            limit: parameters.requestData.limit ?? 10,
            offset: parameters.requestData.offset ?? 0
        }
    );
}
