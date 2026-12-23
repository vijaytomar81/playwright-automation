import { CLAIMS_API_OPERATIONS } from "../claims-operations.config";

import type { EndpointMapping } from "../endpoint.types";

export const claimsEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: { business: "Allianz", brand: "AZO" },
        target: {
            url: "https://exchange-apimangateway-lv-demo.athenapaas.com/apiman-gateway/LvDEMO/claimscenterapi/1.0.0/claims-center/",
            credentials: { profile: "CLAIMS_API_KEY" },
            operations: {
                [CLAIMS_API_OPERATIONS.createClaim]: "underwriting-updates"
            }
        }
    }
] satisfies readonly EndpointMapping[]);
