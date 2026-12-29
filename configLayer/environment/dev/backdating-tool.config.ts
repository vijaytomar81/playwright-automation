import type { EndpointMapping } from "../endpoint-registry.types";

export const backdatingToolEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Partnership"
        },
        target: {
            url: "https://backdating-tool-ferry-dev.athenapaas.com/"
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
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://backdating-tool-lv-test-britannia.athenapaas.com/"
        }
    }
] satisfies readonly EndpointMapping[]);
