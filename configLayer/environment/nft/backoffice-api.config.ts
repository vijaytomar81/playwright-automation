import type { EndpointMapping } from "../endpoint-registry.types";

/** Base URL and credential profiles; auth behavior is defined by API operations. */
export const backofficeApiEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: { business: "Allianz", brand: "AZO" },
        target: {
            url: "https://backoffice-apimangateway-lv-test.athenapaas.com/apiman-gateway/LvTEST/",
            credentials: {
                usernameProfile: "BACKOFFICE_API_USERNAME",
                passwordProfile: "BACKOFFICE_API_PASSWORD",
                apiKeyProfile: "BACKOFFICE_API_KEY"
            }
        }
    },
    {
        scope: { business: "Allianz", brand: "BRI" },
        target: {
            url: "https://backoffice-apimangateway-lv-test-britannia.athenapaas.com/apiman-gateway/LvTEST/",
            credentials: {
                usernameProfile: "BACKOFFICE_API_USERNAME",
                passwordProfile: "BACKOFFICE_API_PASSWORD",
                apiKeyProfile: "BACKOFFICE_API_KEY"
            }
        }
    },
    {
        scope: { business: "Partnership" },
        target: {
            url: "https://backoffice-apimangateway-ferry-test.athenapaas.com/apiman-gateway/FerryTEST/",
            credentials: {
                usernameProfile: "BACKOFFICE_API_USERNAME",
                passwordProfile: "BACKOFFICE_API_PASSWORD",
                apiKeyProfile: "BACKOFFICE_API_KEY"
            }
        }
    }
]);
