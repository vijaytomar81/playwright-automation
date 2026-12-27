import type { EndpointMapping } from "../endpoint-registry.types";

export const cnfAggEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            channel: "CNF"
        },
        target: {
            url: "https://my.confusedpartnertest.co.uk/"
        }
    }
] satisfies readonly EndpointMapping[]);
