import type { APIRequestContext, APIResponse } from "@playwright/test";

import { resolveEndpointOperation } from "@api/auth";

import type { ApplicationSystem } from "@config/environment/endpoint-registry.types";
import type { BackOfficeApiContext, PartySearchRequest } from "./backoffice-api.types";
import {
    GET_EXTERNAL_CLAIMS_OPERATION_ID,
    getExternalClaims
} from "../operations/parties/get-external-claims.operation";
import {
    GET_PARTY_INVOICES_OPERATION_ID,
    getPartyInvoices
} from "../operations/parties/get-party-invoices.operation";
import { INVOICE_PATH_BY_BUSINESS } from "../operations/support-portal-routes.config";
import {
    GET_POLICY_DELINQUENCY_HISTORY_OPERATION_ID,
    getPolicyDelinquencyHistory
} from "../operations/policies/get-policy-delinquency-history.operation";
import {
    GET_INTERACTION_OPERATION_ID,
    getInteraction
} from "../operations/interactions/get-interaction.operation";
import {
    SEARCH_PARTY_OPERATION_ID,
    searchParty
} from "../operations/parties/search-party.operation";
import { BACKOFFICE_API_OPERATION_AUTH } from "../operation-auth.config";

const BACKOFFICE_APPLICATION: ApplicationSystem = "BackOfficeApi";

/** BackOffice facade; operation behavior is local and URL/credential profiles come from environment config. */
export class BackOfficeApiClient {
    constructor(
        private readonly request: APIRequestContext,
        private readonly context: BackOfficeApiContext,
        private readonly authorizationToken?: string,
        private readonly environment: NodeJS.ProcessEnv = process.env
    ) {}

    getInteraction(interactionId: string): Promise<APIResponse> {
        return getInteraction(
            this.request,
            this.resolveOperation(
                GET_INTERACTION_OPERATION_ID,
                BACKOFFICE_API_OPERATION_AUTH[GET_INTERACTION_OPERATION_ID]
            ),
            {
                interactionId,
                business: this.context.hierarchy.business ?? "",
                environment: this.environment,
                bearerToken: this.authorizationToken
            }
        );
    }

    getPartyInvoices(userReferenceId: string): Promise<APIResponse> {
        const business = this.context.hierarchy.business;
        if (business !== "Allianz" && business !== "Partnership") {
            throw new Error("Invoice route is not configured for this business.");
        }
        return getPartyInvoices(
            this.request,
            this.resolveOperation(
                GET_PARTY_INVOICES_OPERATION_ID,
                BACKOFFICE_API_OPERATION_AUTH[GET_PARTY_INVOICES_OPERATION_ID]
            ),
            {
                userReferenceId,
                invoicePath: INVOICE_PATH_BY_BUSINESS[business],
                business,
                environment: this.environment,
                bearerToken: this.authorizationToken
            }
        );
    }

    getPolicyDelinquencyHistory(policyNumber: string): Promise<APIResponse> {
        return getPolicyDelinquencyHistory(
            this.request,
            this.resolveOperation(
                GET_POLICY_DELINQUENCY_HISTORY_OPERATION_ID,
                BACKOFFICE_API_OPERATION_AUTH[GET_POLICY_DELINQUENCY_HISTORY_OPERATION_ID]
            ),
            {
                policyNumber,
                business: this.context.hierarchy.business ?? "",
                environment: this.environment,
                bearerToken: this.authorizationToken
            }
        );
    }

    searchParty(requestData: PartySearchRequest): Promise<APIResponse> {
        return searchParty(
            this.request,
            this.resolveOperation(
                SEARCH_PARTY_OPERATION_ID,
                BACKOFFICE_API_OPERATION_AUTH[SEARCH_PARTY_OPERATION_ID]
            ),
            {
                requestData,
                business: this.context.hierarchy.business ?? "",
                environment: this.environment,
                bearerToken: this.authorizationToken
            }
        );
    }

    getExternalClaims(userReferenceId: string): Promise<APIResponse> {
        return getExternalClaims(
            this.request,
            this.resolveOperation(
                GET_EXTERNAL_CLAIMS_OPERATION_ID,
                BACKOFFICE_API_OPERATION_AUTH[GET_EXTERNAL_CLAIMS_OPERATION_ID]
            ),
            {
                userReferenceId,
                business: this.context.hierarchy.business ?? "",
                environment: this.environment,
                bearerToken: this.authorizationToken
            }
        );
    }

    private resolveOperation(
        operation: string,
        auth: import("@api/auth/endpoint.types").EndpointAuthenticationConfiguration
    ) {
        return resolveEndpointOperation(
            {
                environment: this.context.environment,
                application: BACKOFFICE_APPLICATION,
                hierarchy: this.context.hierarchy
            },
            operation,
            auth
        );
    }
}
