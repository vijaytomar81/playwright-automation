import { customerPortalEndpoints } from "./customer-portal.config";
import { sapiensSupportPortalEndpoints } from "./sapiens-support-portal.config";
import { allianzSupportPortalEndpoints } from "./allianz-support-portal.config";
import { backdatingToolEndpoints } from "./backdating-tool.config";
import { aggTestToolEndpoints } from "./agg-test-tool.config";
import { backofficeApiEndpoints } from "./backoffice-api.config";
import { testingApiEndpoints } from "./testing-api.config";
import { activeMqPortalEndpoints } from "./active-mq-portal.config";
import { ctmAggEndpoints } from "./ctm-agg.config";
import { cnfAggEndpoints } from "./cnf-agg.config";
import { msmAggEndpoints } from "./msm-agg.config";
import { gocoAggEndpoints } from "./goco-agg.config";
import { gmailApiEndpoints } from "./gmail-api.config";
import { claimsEndpoints } from "./claims.config";

import type { EnvironmentEndpointConfiguration } from "../endpoint-registry.types";

export const localhostEndpointConfiguration: EnvironmentEndpointConfiguration = Object.freeze({
    applications: Object.freeze({
        CustomerPortal: customerPortalEndpoints,
        SAPIENS_SUPPORT_PORTAL: sapiensSupportPortalEndpoints,
        ALLIANZ_SUPPORT_PORTAL: allianzSupportPortalEndpoints,
        BackdatingTool: backdatingToolEndpoints,
        AGGTestTool: aggTestToolEndpoints,
        BackOfficeApi: backofficeApiEndpoints,
        TestingAPI: testingApiEndpoints,
        ActiveMQPortal: activeMqPortalEndpoints,
        CTMAgg: ctmAggEndpoints,
        CNFAgg: cnfAggEndpoints,
        MSMAgg: msmAggEndpoints,
        GoCoAgg: gocoAggEndpoints,
        GmailAPI: gmailApiEndpoints,
        Claims: claimsEndpoints
    })
});
