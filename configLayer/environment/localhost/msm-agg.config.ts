import type { EndpointMapping } from "../endpoint-registry.types";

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
