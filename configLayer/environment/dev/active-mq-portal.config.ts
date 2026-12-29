import type { EndpointMapping } from "../endpoint-registry.types";

export const activeMqPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Partnership"
        },
        target: {
            url: "https://activemqmonitor-ferry-dev.athenapaas.com"
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: { business: "Allianz", brand: "BRI" },
        target: {
            url: "https://activemqmonitor-lv-test-britannia.athenapaas.com"
        }
    }
] satisfies readonly EndpointMapping[]);
