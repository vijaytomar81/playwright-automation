import { CLAIMS_API_OPERATIONS } from "../claims-operations.config";

import type { EndpointMapping } from "../endpoint.types";

export const claimsEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: { business: "Allianz", brand: "AZO" },
        target: {
            url: "https://exchange-apimangateway-lv-nft-common.athenapaas.com/apiman-gateway/LvNFT/claimscenterapi/1.0.0/claims-center/",
            operations: {
                [CLAIMS_API_OPERATIONS.createClaim]: {
                    url: "https://exchange-apimangateway-lv-nft-common.athenapaas.com/apiman-gateway/LvNFT/claimscenterapi/1.0.0/claims-center/underwriting-updates",
                    credentials: { profile: "CLAIMS_CREATE_API_KEY" }
                },
                [CLAIMS_API_OPERATIONS.updateClaim]: {
                    url: "https://exchange-apimangateway-lv-nft-common.athenapaas.com/apiman-gateway/LvNFT/claimscenterapi/1.0.0/claims-center/underwriting-updates",
                    credentials: { profile: "CLAIMS_UPDATE_API_KEY" }
                },
                [CLAIMS_API_OPERATIONS.fullPolicyLookup]: {
                    url: "https://exchange-apimangateway-lv-nft-common.athenapaas.com/apiman-gateway/LvNFT/claimscenterapi/1.0.0/claims-center/policy-details-for-date",
                    credentials: { profile: "CLAIMS_FULL_POLICY_LOOKUP_API_KEY" }
                }
            }
        }
    }
] satisfies readonly EndpointMapping[]);
