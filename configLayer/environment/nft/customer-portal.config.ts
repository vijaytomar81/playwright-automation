import type { EndpointMapping } from "../endpoint.types";

export const customerPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://portal-britannia-nft.athenapaas.com/"
        }
    }
] satisfies readonly EndpointMapping[]);
