import { CLAIMS_API_OPERATIONS } from "../claims-operations.config";

import type { EndpointMapping } from "../endpoint.types";

export const claimsEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: { business: "Allianz", brand: "AZO" },
        target: {
            url: "https://exchange-apimangateway-lv-demo.athenapaas.com/apiman-gateway/LvDEMO/claimscenterapi/1.0.0/claims-center/",
            operations: {
                [CLAIMS_API_OPERATIONS.createClaim]: {
                    url: "https://exchange-apimangateway-lv-demo.athenapaas.com/apiman-gateway/LvDEMO/claimscenterapi/1.0.0/claims-center/underwriting-updates",
                    credentials: { profile: "CLAIMS_CREATE_API_KEY" }
                },
                [CLAIMS_API_OPERATIONS.updateClaim]: {
                    url: "https://exchange-apimangateway-lv-demo.athenapaas.com/apiman-gateway/LvDEMO/claimscenterapi/1.0.0/claims-center/underwriting-updates",
                    credentials: { profile: "CLAIMS_UPDATE_API_KEY" }
                }
            }
        }
    }
] satisfies readonly EndpointMapping[]);
