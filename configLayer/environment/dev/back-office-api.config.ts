import type { EndpointMapping } from "../endpoint.types";

export const backOfficeApiEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Partnership"
        },
        target: {
            url: "https://backoffice-apimangateway-ferry-dev.athenapaas.com/apiman-gateway/FerryDEV/"
        }
    }
] satisfies readonly EndpointMapping[]);
