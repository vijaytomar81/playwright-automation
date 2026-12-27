import { createMotorClaimRequestBody, expect, test, updateClaim } from "@api/claims-api";

import {
    motorClaimExampleData,
    motorClaimUpdateExampleData,
    requireExampleData
} from "./claims-example-data";

test("example: update an existing Motor claim with POST", async ({
    request,
    claimsEnvironment
}) => {
    const data = motorClaimExampleData;
    const updateData = motorClaimUpdateExampleData;
    requireExampleData([updateData.claimNumber, updateData.policyNumber], "Motor claim update");

    const existingBody = createMotorClaimRequestBody({
        ...data,
        policyNumber: updateData.policyNumber
    });
    existingBody.claim.claimNumber = updateData.claimNumber;

    const response = await updateClaim(request, claimsEnvironment, {
        existingBody,
        claimNumber: updateData.claimNumber,
        httpMethod: "POST",
        policyNumber: updateData.policyNumber,
        updates: updateData.updates,
        product: "Motor"
    });
    expect(response.ok()).toBeTruthy();
});
