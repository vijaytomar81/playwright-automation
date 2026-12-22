import type { EndpointMapping } from "../endpoint.types";

export const sapiensSupportPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://sapiens-support-portal-lv-nft-britannia.athenapaas.com/"
        }
    }
] satisfies readonly EndpointMapping[]);
