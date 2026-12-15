import { expect, test } from "@playwright/test";

import { resolveDataHierarchyScopes } from "@data/utils/hierarchy-channels";
import { resolveChannelModes } from "@data/utils/data-mode-resolver";

test.describe("Data mode channel routing", () => {
    test("defaults every selected channel to formBasedData", () => {
        const [partnership] = resolveDataHierarchyScopes({ business: "Partnership" });
        expect(resolveChannelModes(partnership, "formBasedData")).toEqual({
            formBasedData: ["DJ"],
            toolBasedData: []
        });
    });

    test("uses the hierarchy PCW channel group for toolBasedData", () => {
        const [azoMotor] = resolveDataHierarchyScopes({
            business: "Allianz",
            brand: "AZO",
            product: "Motor"
        });
        expect(resolveChannelModes(azoMotor, "toolBasedData")).toEqual({
            formBasedData: ["DJ"],
            toolBasedData: ["CTM", "CNF", "GoCo", "MSM"]
        });
    });

    test("keeps all configured channels formBasedData for the default mode", () => {
        const [azoMotor] = resolveDataHierarchyScopes({
            business: "Allianz",
            brand: "AZO",
            product: "Motor"
        });
        expect(resolveChannelModes(azoMotor, "formBasedData")).toEqual({
            formBasedData: ["DJ", "CTM", "CNF", "GoCo", "MSM"],
            toolBasedData: []
        });
    });
});
