import type { EndpointMapping } from "../endpoint.types";

export const gocoAggEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            channel: "GoCo"
        },
        target: {
            url: "https://www.partnertest-gocompare.com/journeys/car/vehicle"
        }
    }
] satisfies readonly EndpointMapping[]);
