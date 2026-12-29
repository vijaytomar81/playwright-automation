import type { APIRequestContext, APIResponse } from "@playwright/test";

import type { ResolvedEndpointOperation } from "@api/auth/endpoint.types";
import { sendTestingApiPost } from "../../core/testing-api-request";
import type { TestingApiContext, BackdatingQueryParameters } from "../../core/testing-api.types";

export const PREVIEW_BACKDATING_OPERATION_ID = "previewBackdating";

export function previewBackdating(
    request: APIRequestContext,
    endpoint: ResolvedEndpointOperation,
    context: TestingApiContext,
    environment: NodeJS.ProcessEnv,
    parameters: BackdatingQueryParameters
): Promise<APIResponse> {
    return sendTestingApiPost(request, endpoint, context, environment, parameters);
}
