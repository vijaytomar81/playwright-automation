import type { EndpointMapping } from "../endpoint.types";

export const msmAggEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            channel: "MSM"
        },
        target: {
            url: "https://pre.moneysupermarket.dev"
        }
    }
] satisfies readonly EndpointMapping[]);
