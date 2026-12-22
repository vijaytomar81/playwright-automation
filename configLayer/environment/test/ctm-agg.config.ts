import type { EndpointMapping } from "../endpoint.types";

export const ctmAggEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            channel: "CTM"
        },
        target: {
            url: "https://journey-gateway-product.uat.ctmers.io/car/5.0/start"
        }
    }
] satisfies readonly EndpointMapping[]);
