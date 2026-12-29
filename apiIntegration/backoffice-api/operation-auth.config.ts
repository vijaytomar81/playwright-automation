import type { EndpointAuthenticationConfiguration } from "@api/auth/endpoint.types";

import { GET_EXTERNAL_CLAIMS_OPERATION_ID } from "./operations/parties/get-external-claims.operation";
import { GET_PARTY_INVOICES_OPERATION_ID } from "./operations/parties/get-party-invoices.operation";
import { SEARCH_PARTY_OPERATION_ID } from "./operations/parties/search-party.operation";
import { GET_POLICY_DELINQUENCY_HISTORY_OPERATION_ID } from "./operations/policies/get-policy-delinquency-history.operation";
import { GET_INTERACTION_OPERATION_ID } from "./operations/interactions/get-interaction.operation";

type BackOfficeOperationId =
    | typeof GET_INTERACTION_OPERATION_ID
    | typeof GET_EXTERNAL_CLAIMS_OPERATION_ID
    | typeof GET_PARTY_INVOICES_OPERATION_ID
    | typeof SEARCH_PARTY_OPERATION_ID
    | typeof GET_POLICY_DELINQUENCY_HISTORY_OPERATION_ID;

/** Authentication schemes keyed by IDs exported from each BackOffice operation. */
export const BACKOFFICE_API_OPERATION_AUTH = {
    [GET_INTERACTION_OPERATION_ID]: {
        type: "basic+apiKey",
        apiKey: { placement: "query", name: "apiKey" }
    },
    [GET_EXTERNAL_CLAIMS_OPERATION_ID]: {
        type: "basic+apiKey",
        apiKey: { placement: "query", name: "apiKey" }
    },
    [GET_PARTY_INVOICES_OPERATION_ID]: {
        type: "basic+apiKey",
        apiKey: { placement: "query", name: "apiKey" }
    },
    [SEARCH_PARTY_OPERATION_ID]: {
        type: "basic+apiKey",
        apiKey: { placement: "query", name: "apiKey" }
    },
    [GET_POLICY_DELINQUENCY_HISTORY_OPERATION_ID]: {
        type: "basic+apiKey",
        apiKey: { placement: "query", name: "apiKey" }
    }
} satisfies Record<BackOfficeOperationId, EndpointAuthenticationConfiguration>;
