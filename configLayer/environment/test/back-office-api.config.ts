import type { EndpointMapping } from "../endpoint.types";

export const backOfficeApiEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "AZO"
        },
        target: {
            url: "https://backoffice-apimangateway-lv-test.athenapaas.com/apiman-gateway/LvTEST/"
        }
    },
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://backoffice-apimangateway-lv-test-britannia.athenapaas.com/apiman-gateway/LvTEST/"
        }
    },
    {
        scope: {
            business: "Partnership"
        },
        target: {
            url: "https://backoffice-apimangateway-ferry-test.athenapaas.com/apiman-gateway/FerryTEST/"
        }
    }
] satisfies readonly EndpointMapping[]);
