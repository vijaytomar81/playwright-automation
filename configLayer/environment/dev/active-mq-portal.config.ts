import type { EndpointMapping } from "../endpoint.types";
import { activeMqQueueDestinations } from "../active-mq-queues.config";

export const activeMqPortalEndpoints: readonly EndpointMapping[] = Object.freeze([
    {
        scope: {
            business: "Partnership"
        },
        target: {
            url: "https://activemqmonitor-ferry-dev.athenapaas.com",
            queues: [
                activeMqQueueDestinations.renewalClaimImpactProcess,
                activeMqQueueDestinations.renewalClaimImpactTrigger,
                activeMqQueueDestinations.directDebitDelinquencyProcessEvent,
                activeMqQueueDestinations.directDebitMonthlyPaymentValidationInvoice
            ]
        }
    }
] satisfies readonly EndpointMapping[]);
