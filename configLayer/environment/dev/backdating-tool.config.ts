import type { EndpointMapping } from "../endpoint.types";

export const backdatingToolEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Partnership"
        },
        target: {
            url: "https://backdating-tool-ferry-dev.athenapaas.com/"
        }
    }
] satisfies readonly EndpointMapping[]);
