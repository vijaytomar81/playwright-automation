import type { EndpointMapping } from "../endpoint-registry.types";

export const activeMqPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: { business: "Allianz", brand: "BRI" },
        target: {
            url: "https://activemqmonitor-lv-test-britannia.athenapaas.com"
        }
    }
] satisfies readonly EndpointMapping[]);
