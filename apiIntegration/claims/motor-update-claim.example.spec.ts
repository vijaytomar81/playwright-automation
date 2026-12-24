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
            updateData.claimNumber,
            updateData.policyNumber
        ],
        "existing Motor claim"
    );

    // Build the request template and apply the caller-provided existing claim number.
    const existingBody = createMotorClaimRequestBody({
        ...data,
        policyNumber: updateData.policyNumber
    });
    const claimNumber = updateData.claimNumber;
    existingBody.claim.claimNumber = claimNumber;
    const response = await updateClaim(request, claimsEnvironment, {
        existingBody,
        claimNumber,
        policyNumber: updateData.policyNumber,
        updates: {
            ...(updateData.lvFaultRating ? { lvFaultRating: updateData.lvFaultRating } : {}),
            ...(updateData.lossCauseCode
                ? { lossCause: { code: updateData.lossCauseCode } }
                : {}),
            ...(updateData.lossCauseDescription
                ? {
                      lossCause: {
                          ...(updateData.lossCauseCode ? { code: updateData.lossCauseCode } : {}),
                          description: updateData.lossCauseDescription
                      }
                  }
                : {}),
            ...(updateData.lossCircumstanceCode
                ? { lossCircumstances: { code: updateData.lossCircumstanceCode } }
                : {}),
            ...(updateData.lossCircumstanceDescription
                ? {
                      lossCircumstances: {
                          ...(updateData.lossCircumstanceCode
                              ? { code: updateData.lossCircumstanceCode }
                              : {}),
                          description: updateData.lossCircumstanceDescription
                      }
                  }
                : {}),
            ...(updateData.ncdImpact ? { ncdImpact: updateData.ncdImpact } : {})
        },
        product: "Motor"
    });
    expect(response.ok()).toBeTruthy();
});
