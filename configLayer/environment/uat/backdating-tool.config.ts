import type { EndpointMapping } from "../endpoint-registry.types";

export const backdatingToolEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://backdating-tool-lv-uat-britannia.athenapaas.com/"
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Allianz",
            brand: "AZO"
        },
        target: {
            url: "https://backdating-tool-lv-test.athenapaas.com/"
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Partnership"
        },
        target: {
            url: "https://backdating-tool-ferry-test.athenapaas.com/"
        }
    }
] satisfies readonly EndpointMapping[]);
