import { expect, test } from "@api/claims";
import { fullPolicyLookup } from "../helpers/full-policy-lookup.helper";

import { homeFullPolicyLookupExampleData, requireExampleData } from "./claims-example-data";

test("example: look up a Home full policy", async ({ request, claimsEnvironment }) => {
    const requestData = homeFullPolicyLookupExampleData;
    requireExampleData([requestData.policyNumber, requestData.lossDate], "Home policy lookup");

    const response = await fullPolicyLookup(request, claimsEnvironment, {
        ...requestData,
        product: "Home"
    });
    expect(response.ok()).toBeTruthy();
});
