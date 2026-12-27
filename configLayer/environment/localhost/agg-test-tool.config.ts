import type { EndpointMapping } from "../endpoint-registry.types";

export const aggTestToolEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "AZO"
        },
        target: {
            url: "https://aggregator-test-portal-lv-test.athenapaas.com/"
        }
    },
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
