import { createHomeClaimRequestBody, expect, test, updateClaim } from "@api/claims-api";

import {
    homeClaimExampleData,
    homeClaimUpdateExampleData,
    requireExampleData
} from "./claims-example-data";

test("example: update an existing Home claim with POST", async ({ request, claimsEnvironment }) => {
    const data = homeClaimExampleData;
    const updateData = homeClaimUpdateExampleData;
    requireExampleData([updateData.claimNumber, updateData.policyNumber], "Home claim update");

    const existingBody = createHomeClaimRequestBody({
        ...data,
        policyNumber: updateData.policyNumber
    });
    existingBody.Claim.ClaimNumber = updateData.claimNumber;

    const response = await updateClaim(request, claimsEnvironment, {
        existingBody,
        claimNumber: updateData.claimNumber,
        httpMethod: "POST",
        policyNumber: updateData.policyNumber,
        updates: updateData.updates,
        product: "Home"
    });
    expect(response.ok()).toBeTruthy();
});
