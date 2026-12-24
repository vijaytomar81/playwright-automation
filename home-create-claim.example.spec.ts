import { expect, test } from "@api/claims";
import { createClaim } from "../helpers/create-claim.helper";

import { homeClaimExampleData, requireExampleData } from "./claims-example-data";

test("example: create a Home claim", async ({ request, claimsEnvironment }) => {
    const data = homeClaimExampleData;
    requireExampleData([data.claimNumber, data.lvFaultRating, data.policyNumber], "Home claim");

    const response = await createClaim(request, claimsEnvironment, { ...data, product: "Home" });
    expect(response.ok()).toBeTruthy();
});
