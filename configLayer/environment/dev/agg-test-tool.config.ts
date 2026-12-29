import type { EndpointMapping } from "../endpoint-registry.types";

export const aggTestToolEndpoints: readonly EndpointMapping[] = Object.freeze([
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Allianz",
            brand: "AZO"
        },
        target: {
            url: "https://aggregator-test-portal-lv-test.athenapaas.com/"
        }
    },
    // TEST-derived placeholder for an unconfigured hierarchy mapping.
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://aggregator-test-portal-lv-test-britannia.athenapaas.com/"
        }
    }
] satisfies readonly EndpointMapping[]);
