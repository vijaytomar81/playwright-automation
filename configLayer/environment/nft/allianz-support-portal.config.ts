import type { EndpointMapping } from "../endpoint.types";

export const allianzSupportPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://agentportal-britannia-nft.athenapaas.com/"
        }
    }
] satisfies readonly EndpointMapping[]);
