import { createMotorClaimRequestBody, expect, test } from "@api/claims";
import { updateClaim } from "../helpers/update-claim.helper";

import {
    motorClaimExampleData,
    motorClaimUpdateExampleData,
    requireExampleData
} from "./claims-example-data";

test("example: update an existing Motor claim to Non-Fault", async ({
    request,
    claimsEnvironment
}) => {
    const data = motorClaimExampleData;
    const updateData = motorClaimUpdateExampleData;
    requireExampleData(
        [
            data.claimNumber,
            data.lvFaultRating,
            data.policyNumber,
            updateData.lvFaultRating,
            updateData.lossCauseCode,
            updateData.lossCircumstanceCode,
            updateData.ncdImpact
        ],
        "existing Motor claim"
    );

    // Use the same values and overrides that produced the existing claim body.
    const existingBody = createMotorClaimRequestBody(data);
    const response = await updateClaim(request, claimsEnvironment, {
        existingBody,
        claimNumber: data.claimNumber,
        policyNumber: data.policyNumber,
        updates: {
            lvFaultRating: updateData.lvFaultRating,
            lossCause: { code: updateData.lossCauseCode },
            lossCircumstances: { code: updateData.lossCircumstanceCode },
            ncdImpact: updateData.ncdImpact
        },
        product: "Motor"
    });
    expect(response.ok()).toBeTruthy();
});
