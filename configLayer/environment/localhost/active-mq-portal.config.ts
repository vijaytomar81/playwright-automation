import { activeMqQueueDestinations } from "../active-mq-queues.config";
import type { EndpointMapping } from "../endpoint.types";

export const activeMqPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: { business: "Partnership" },
        target: {
            url: "http://localhost:9161",
            queues: [
                activeMqQueueDestinations.renewalClaimImpactProcess,
                activeMqQueueDestinations.renewalClaimImpactTrigger
            ]
        }
    }
] satisfies readonly EndpointMapping[]);
