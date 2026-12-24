import { createHomeClaimRequestBody, expect, test } from "@api/claims";
import { updateClaim } from "../helpers/update-claim.helper";

import {
    homeClaimExampleData,
    homeClaimUpdateExampleData,
    requireExampleData
} from "./claims-example-data";

test("example: update an existing Home claim", async ({ request, claimsEnvironment }) => {
    const data = homeClaimExampleData;
    const updateData = homeClaimUpdateExampleData;
    requireExampleData(
        [
            updateData.claimNumber,
            updateData.policyNumber
        ],
        "Home claim update"
    );

    // Build the request template and apply the caller-provided existing claim number.
    const existingBody = createHomeClaimRequestBody({
        ...data,
        policyNumber: updateData.policyNumber
    });
    const claimNumber = updateData.claimNumber;
    existingBody.Claim.ClaimNumber = claimNumber;
    const response = await updateClaim(request, claimsEnvironment, {
        existingBody,
        claimNumber,
        policyNumber: updateData.policyNumber,
        updates: {
            ...(updateData.lossCauseCode
                ? { LossCause: { Code: updateData.lossCauseCode } }
                : {}),
            ...(updateData.lossCauseDescription
                ? {
                      LossCause: {
                          ...(updateData.lossCauseCode ? { Code: updateData.lossCauseCode } : {}),
                          Description: updateData.lossCauseDescription
                      }
                  }
                : {}),
            ...(updateData.lossCircumstanceCode
                ? {
                      LossCircumstances_Ext: {
                          Code: updateData.lossCircumstanceCode,
                          ...(updateData.lossCircumstanceDescription
                              ? { Description: updateData.lossCircumstanceDescription }
                              : {})
                      }
                  }
                : {}),
            ...(updateData.lossCircumstanceDescription && !updateData.lossCircumstanceCode
                ? {
                      LossCircumstances_Ext: {
                          Description: updateData.lossCircumstanceDescription
                      }
                  }
                : {}),
            ...(updateData.lossOriginCode || updateData.lossOriginDescription
                ? {
                      LossOrigin_Ext: {
                          ...(updateData.lossOriginCode ? { Code: updateData.lossOriginCode } : {}),
                          ...(updateData.lossOriginDescription
                              ? { Description: updateData.lossOriginDescription }
                              : {})
                      }
                  }
                : {})
        },
        product: "Home"
    });
    expect(response.ok()).toBeTruthy();
});
