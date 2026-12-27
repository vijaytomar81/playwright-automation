import type { APIRequestContext, APIResponse } from "@playwright/test";

import type { ResolvedEndpointOperation } from "@api/auth/endpoint.types";
import { sendTestingApiPost } from "../../core/testing-api-request";
import type {
    TestingApiContext,
    BackdatingQueryParameters,
    TestingApiRequestBody
} from "../../core/testing-api.types";

export const CHANGE_PAYMENT_DAY_OPERATION_ID = "changePaymentDay";

export function changePaymentDay(
    request: APIRequestContext,
    endpoint: ResolvedEndpointOperation,
    context: TestingApiContext,
    environment: NodeJS.ProcessEnv,
    parameters: BackdatingQueryParameters,
    body: TestingApiRequestBody
): Promise<APIResponse> {
    return sendTestingApiPost(request, endpoint, context, environment, parameters, body);
}
