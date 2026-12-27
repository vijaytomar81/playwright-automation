import type { EndpointMapping } from "../endpoint-registry.types";

export const claimsEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: { business: "Allianz", brand: "AZO" },
        target: {
            urls: {
                // TEST-derived placeholder until the NFT write gateway is confirmed.
                claimsWriteGateway:
                    "https://exchange-apimangateway-lv-test.athenapaas.com/apiman-gateway/LvTEST/",
                claimsCommonGateway:
                    "https://exchange-apimangateway-lv-nft-common.athenapaas.com/apiman-gateway/LvNFT/"
            },
            credentialProfiles: {
                createClaim: "CLAIMS_CREATE_API_KEY",
                updateClaim: "CLAIMS_UPDATE_API_KEY",
                fullPolicyLookup: "CLAIMS_FULL_POLICY_LOOKUP_API_KEY"
            }
        }
    }
] satisfies readonly EndpointMapping[]);
