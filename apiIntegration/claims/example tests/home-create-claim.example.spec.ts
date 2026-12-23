import { expect, test } from "@api/claims";
import { createClaim } from "../helpers/create-claim.helper";

import { homeClaimExampleData, requireExampleData } from "./claims-example-data";

test("example: create a Home claim", async ({ request, claimsEnvironment }) => {
    const data = homeClaimExampleData;
    requireExampleData(
        [
            data.claimNumber,
            data.lossDate,
            data.lvFaultRating,
            data.policyNumber,
            data.reportedDate,
            data.updateTime
        ],
        "Home claim"
    );

    const response = await createClaim(request, claimsEnvironment, { ...data, product: "Home" });
    expect(response.ok()).toBeTruthy();
});
