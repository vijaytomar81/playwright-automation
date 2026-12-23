import { expect, test } from "@api/claims";
import { createClaim } from "../helpers/create-claim.helper";

import { motorClaimExampleData, requireExampleData } from "./claims-example-data";

test("example: create a Motor claim", async ({ request, claimsEnvironment }) => {
    const data = motorClaimExampleData;
    requireExampleData(
        [
            data.claimNumber,
            data.lossDate,
            data.lvFaultRating,
            data.policyNumber,
            data.reportedDate,
            data.updateTime
        ],
        "Motor claim"
    );

    const response = await createClaim(request, claimsEnvironment, { ...data, product: "Motor" });
    expect(response.ok()).toBeTruthy();
});
