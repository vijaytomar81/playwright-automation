import { expect, test } from "@api/claims";
import { fullPolicyLookup } from "../helpers/full-policy-lookup.helper";

import { motorFullPolicyLookupExampleData, requireExampleData } from "./claims-example-data";

test("example: look up a Motor full policy", async ({ request, claimsEnvironment }) => {
    const requestData = motorFullPolicyLookupExampleData;
    requireExampleData([requestData.policyNumber, requestData.lossDate], "Motor policy lookup");

    const response = await fullPolicyLookup(request, claimsEnvironment, {
        ...requestData,
        product: "Motor"
    });
    expect(response.ok()).toBeTruthy();
});
