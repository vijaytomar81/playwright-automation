import { expect, test, updateClaim } from "@api/claims-api";

import { homeClaimUpdateExampleData, requireExampleData } from "./claims-example-data";

test("example: update an existing Home claim with PATCH", async ({
    request,
    claimsEnvironment
}) => {
    const updateData = homeClaimUpdateExampleData;
    requireExampleData([updateData.claimNumber, updateData.policyNumber], "Home claim update");

    const response = await updateClaim(request, claimsEnvironment, {
        claimNumber: updateData.claimNumber,
        httpMethod: "PATCH",
        policyNumber: updateData.policyNumber,
        updates: updateData.updates,
        product: "Home"
    });
    expect(response.ok()).toBeTruthy();
});
