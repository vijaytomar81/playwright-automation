import type { EndpointMapping } from "../endpoint.types";

export const backdatingToolEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://backdating-tool-lv-uat-britannia.athenapaas.com/"
        }
    }
] satisfies readonly EndpointMapping[]);
