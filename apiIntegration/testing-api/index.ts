export { TestingApiClient } from "./core/testing-api-client";
export type {
    BackdatingQueryParameters,
    TestingApiContext,
    TestingApiRequestBody
} from "./core/testing-api.types";

import type { APIRequestContext, APIResponse } from "@playwright/test";
import { TestingApiClient } from "./core/testing-api-client";
import type {
    BackdatingQueryParameters,
    TestingApiContext,
    TestingApiRequestBody
} from "./core/testing-api.types";

export function backdatePolicies(
    request: APIRequestContext,
    context: TestingApiContext,
    parameters: BackdatingQueryParameters,
    body: TestingApiRequestBody,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return new TestingApiClient(request, context, environment).backdatePolicies(parameters, body);
}

export function changePaymentDay(
    request: APIRequestContext,
    context: TestingApiContext,
    parameters: BackdatingQueryParameters,
    body: TestingApiRequestBody,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return new TestingApiClient(request, context, environment).changePaymentDay(parameters, body);
}

export function previewBackdating(
    request: APIRequestContext,
    context: TestingApiContext,
    parameters: BackdatingQueryParameters,
    environment: NodeJS.ProcessEnv = process.env
): Promise<APIResponse> {
    return new TestingApiClient(request, context, environment).previewBackdating(parameters);
}
