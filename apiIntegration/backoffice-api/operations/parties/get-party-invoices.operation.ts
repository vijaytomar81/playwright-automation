import type { APIRequestContext, APIResponse } from "@playwright/test";

import type { ResolvedEndpointOperation } from "@api/auth/endpoint.types";
import type { BackOfficeOperationContext } from "../../core/backoffice-api.types";
import { sendBackofficeRequest } from "../../core/backoffice-request";
import { getSupportPortalApiPrefix } from "../support-portal-routes.config";

export const GET_PARTY_INVOICES_OPERATION_ID = "getPartyInvoices";

export function getPartyInvoices(
    request: APIRequestContext,
    operation: ResolvedEndpointOperation,
    parameters: BackOfficeOperationContext & {
        readonly userReferenceId: string;
        readonly invoicePath: string;
    }
): Promise<APIResponse> {
    return sendBackofficeRequest(
        request,
        operation,
        `${getSupportPortalApiPrefix(parameters.business)}/1.0.0/parties/{userReferenceId}/{invoicePath}`,
        parameters.environment,
        parameters.bearerToken,
        "GET",
        {
            userReferenceId: parameters.userReferenceId,
            invoicePath: parameters.invoicePath
        }
    );
}
