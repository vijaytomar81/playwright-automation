import { createClaim, expect, test } from "@api/claims-api";

import { motorClaimExampleData, requireExampleData } from "./claims-example-data";

test("example: create a Motor claim", async ({ request, claimsEnvironment }) => {
    const data = motorClaimExampleData;
    requireExampleData([data.policyNumber], "Motor claim");

    const response = await createClaim(request, claimsEnvironment, { ...data, product: "Motor" });
    expect(response.ok()).toBeTruthy();
});
