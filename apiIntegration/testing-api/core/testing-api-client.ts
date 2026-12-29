import type { APIRequestContext, APIResponse } from "@playwright/test";

import { resolveEndpointOperation } from "@api/auth";

import type { ApplicationSystem } from "@config/environment/endpoint-registry.types";
import type {
    TestingApiContext,
    BackdatingQueryParameters,
    TestingApiRequestBody
} from "./testing-api.types";
import {
    CHANGE_PAYMENT_DAY_OPERATION_ID,
    changePaymentDay
} from "../operations/payment-day/change-payment-day.operation";
import {
    PREVIEW_BACKDATING_OPERATION_ID,
    previewBackdating
} from "../operations/backdating/preview-backdating.operation";
import {
    SEND_BACKDATE_REQUEST_OPERATION_ID,
    sendBackdateRequest
} from "../operations/backdating/send-backdate-request.operation";
import { TESTING_API_OPERATION_AUTH } from "../operation-auth.config";

const TESTING_API_APPLICATION: ApplicationSystem = "TestingAPI";

/** Testing API facade; operation behavior is local and URL/credential profiles come from environment config. */
export class TestingApiClient {
    constructor(
        private readonly request: APIRequestContext,
        private readonly context: TestingApiContext,
        private readonly environment: NodeJS.ProcessEnv = process.env
    ) {}

    backdatePolicies(
        parameters: BackdatingQueryParameters,
        body: TestingApiRequestBody
    ): Promise<APIResponse> {
        return sendBackdateRequest(
            this.request,
            this.resolveOperation(
                SEND_BACKDATE_REQUEST_OPERATION_ID,
                TESTING_API_OPERATION_AUTH[SEND_BACKDATE_REQUEST_OPERATION_ID]
            ),
            this.context,
            this.environment,
            parameters,
            body
        );
    }

    changePaymentDay(
        parameters: BackdatingQueryParameters,
        body: TestingApiRequestBody
    ): Promise<APIResponse> {
        return changePaymentDay(
            this.request,
            this.resolveOperation(
                CHANGE_PAYMENT_DAY_OPERATION_ID,
                TESTING_API_OPERATION_AUTH[CHANGE_PAYMENT_DAY_OPERATION_ID]
            ),
            this.context,
            this.environment,
            parameters,
            body
        );
    }

    previewBackdating(parameters: BackdatingQueryParameters): Promise<APIResponse> {
        return previewBackdating(
            this.request,
            this.resolveOperation(
                PREVIEW_BACKDATING_OPERATION_ID,
                TESTING_API_OPERATION_AUTH[PREVIEW_BACKDATING_OPERATION_ID]
            ),
            this.context,
            this.environment,
            parameters
        );
    }

    private resolveOperation(
        operation: string,
        auth: import("@api/auth/endpoint.types").EndpointAuthenticationConfiguration
    ) {
        return resolveEndpointOperation(
            {
                environment: this.context.environment,
                application: TESTING_API_APPLICATION,
                hierarchy: this.context.hierarchy
            },
            operation,
            auth
        );
    }
}
