import { expect, test } from "@api/claims";
import { updateClaim } from "../helpers/update-claim.helper";

import {
    motorClaimUpdateExampleData,
    requireExampleData
} from "./claims-example-data";

test("example: update an existing Motor claim with PATCH", async ({ request, claimsEnvironment }) => {
    const updateData = motorClaimUpdateExampleData;
    requireExampleData([updateData.claimNumber, updateData.policyNumber], "Motor claim update");

    const response = await updateClaim(request, claimsEnvironment, {
        claimNumber: updateData.claimNumber,
        httpMethod: "PATCH",
        policyNumber: updateData.policyNumber,
        updates: updateData.updates,
        product: "Motor"
    });
    expect(response.ok()).toBeTruthy();
});
