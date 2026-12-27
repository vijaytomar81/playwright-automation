import type { EndpointAuthenticationConfiguration } from "@api/auth/endpoint.types";

import { PREVIEW_BACKDATING_OPERATION_ID } from "./operations/backdating/preview-backdating.operation";
import { SEND_BACKDATE_REQUEST_OPERATION_ID } from "./operations/backdating/send-backdate-request.operation";
import { CHANGE_PAYMENT_DAY_OPERATION_ID } from "./operations/payment-day/change-payment-day.operation";

type TestingApiOperationId =
    | typeof PREVIEW_BACKDATING_OPERATION_ID
    | typeof SEND_BACKDATE_REQUEST_OPERATION_ID
    | typeof CHANGE_PAYMENT_DAY_OPERATION_ID;

/** Authentication schemes keyed by IDs exported from each Testing API operation. */
export const TESTING_API_OPERATION_AUTH = {
    [PREVIEW_BACKDATING_OPERATION_ID]: {
        type: "basic+apiKey",
        apiKey: { placement: "query", name: "apiKey" }
    },
    [SEND_BACKDATE_REQUEST_OPERATION_ID]: {
        type: "basic+apiKey",
        apiKey: { placement: "query", name: "apiKey" }
    },
    [CHANGE_PAYMENT_DAY_OPERATION_ID]: {
        type: "basic+apiKey",
        apiKey: { placement: "query", name: "apiKey" }
    }
} satisfies Record<TestingApiOperationId, EndpointAuthenticationConfiguration>;
