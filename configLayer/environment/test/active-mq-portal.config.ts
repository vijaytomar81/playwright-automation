import type { EndpointMapping } from "../endpoint.types";
import { activeMqQueueDestinations } from "../active-mq-queues.config";

export const activeMqPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Allianz",
            brand: "BRI"
        },
        target: {
            url: "https://activemqmonitor-lv-test-britannia.athenapaas.com",
            queues: [activeMqQueueDestinations.claimsImpactProcess]
        }
    }
] satisfies readonly EndpointMapping[]);
