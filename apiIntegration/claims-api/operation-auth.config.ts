import type { EndpointAuthenticationConfiguration } from "@api/auth/endpoint.types";

import { CREATE_CLAIM_OPERATION_ID } from "./operations/create-claim.operation";
import { FULL_POLICY_LOOKUP_OPERATION_ID } from "./operations/full-policy-lookup.operation";
import { UPDATE_CLAIM_OPERATION_ID } from "./operations/update-claim.operation";

type ClaimsApiOperationId =
    | typeof CREATE_CLAIM_OPERATION_ID
    | typeof UPDATE_CLAIM_OPERATION_ID
    | typeof FULL_POLICY_LOOKUP_OPERATION_ID;

/** Authentication schemes keyed by IDs exported from each Claims API operation. */
export const CLAIMS_API_OPERATION_AUTH = {
    [CREATE_CLAIM_OPERATION_ID]: {
        type: "apiKey",
        apiKey: { placement: "query", name: "apikey" }
    },
    [UPDATE_CLAIM_OPERATION_ID]: {
        type: "apiKey",
        apiKey: { placement: "query", name: "apikey" }
    },
    [FULL_POLICY_LOOKUP_OPERATION_ID]: {
        type: "apiKey",
        apiKey: { placement: "query", name: "apikey" }
    }
} satisfies Record<ClaimsApiOperationId, EndpointAuthenticationConfiguration>;
