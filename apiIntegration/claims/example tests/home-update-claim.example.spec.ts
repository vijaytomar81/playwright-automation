import { createHomeClaimRequestBody, expect, formatClaimUpdateTime, test } from "@api/claims";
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
            data.claimNumber,
            data.lossDate,
            data.lvFaultRating,
            data.policyNumber,
            data.reportedDate,
            data.updateTime,
            updateData.lossCauseCode
        ],
        "Home claim update"
    );

    // Use the same values and overrides that produced the existing claim body.
    const existingBody = createHomeClaimRequestBody(data);
    const response = await updateClaim(request, claimsEnvironment, {
        existingBody,
        claimNumber: data.claimNumber,
        policyNumber: data.policyNumber,
        updateTime: formatClaimUpdateTime(),
        updates: { LossCause: { Code: updateData.lossCauseCode } },
        product: "Home"
    });
    expect(response.ok()).toBeTruthy();
});
