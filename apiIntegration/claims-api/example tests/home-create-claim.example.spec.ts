import { createClaim, expect, test } from "@api/claims-api";

import { homeClaimExampleData, requireExampleData } from "./claims-example-data";

test("example: create a Home claim", async ({ request, claimsEnvironment }) => {
    const data = homeClaimExampleData;
    requireExampleData([data.policyNumber], "Home claim");

    const response = await createClaim(request, claimsEnvironment, { ...data, product: "Home" });
    expect(response.ok()).toBeTruthy();
});
