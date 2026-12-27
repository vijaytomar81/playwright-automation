import type { EndpointMapping } from "../endpoint-registry.types";

export const sapiensSupportPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://sapiens-kc-support-portal-lv-uat-britannia.athenapaas.com/"
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Allianz",
            brand: "AZO"
        },
        target: {
            url: "https://sapiens-kc-support-portal-lv-test.athenapaas.com/"
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Partnership"
        },
        target: {
            url: "https://sapiens-agent-portal-ferry-test.athenapaas.com/search"
        }
    }
] satisfies readonly EndpointMapping[]);
