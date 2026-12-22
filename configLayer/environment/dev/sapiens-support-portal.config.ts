import type { EndpointMapping } from "../endpoint.types";

export const sapiensSupportPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Partnership"
        },
        target: {
            url: "https://sapiens-agent-portal-ferry-dev.athenapaas.com/search"
        }
    }
] satisfies readonly EndpointMapping[]);
