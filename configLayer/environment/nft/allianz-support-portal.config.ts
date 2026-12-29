import type { EndpointMapping } from "../endpoint-registry.types";

export const allianzSupportPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://agentportal-britannia-nft.athenapaas.com/"
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Allianz",
            brand: "AZO"
        },
        target: {
            url: "https://support-portal-lv-test.athenapaas.com/"
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Partnership"
        },
        target: {
            url: "https://agent-portal-ferry-test.athenapaas.com/search"
        }
    }
] satisfies readonly EndpointMapping[]);
