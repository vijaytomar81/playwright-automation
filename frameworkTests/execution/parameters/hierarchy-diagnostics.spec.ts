import { expect, test } from "@playwright/test";

import { hierarchyConfig } from "@config/execution/hierarchy.config";
import { executionConfig } from "@config/execution/execution.config";

import { resolveHierarchy } from "@framework/execution/parameters/hierarchy-resolver";

import type { HierarchyResolutionOptions } from "@framework/execution/parameters/hierarchy-resolver";

import type { RawHierarchyParameters } from "@framework/execution/parameters/parameter.types";

/**
 * Resolve hierarchy using the authoritative configuration.
 *
 * Individual tests can override resolution policies without
 * modifying shared configuration.
 */
function resolve(
    explicit: RawHierarchyParameters = {},
    overrides: Partial<HierarchyResolutionOptions> = {}
) {
    return resolveHierarchy({
        explicit,
        environment: {},
        defaults: executionConfig.hierarchyDefaults,
        mandatory: executionConfig.mandatoryHierarchyParameters,
        configuration: hierarchyConfig,
        hierarchyRequired: true,
        ...overrides
    });
}

test.describe("Channel group diagnostic coverage", () => {
    const configuration = {
        ...hierarchyConfig,
        businesses: {
            ...hierarchyConfig.businesses,
            AdditionalBusiness: {
                AdditionalBrand: {
                    Motor: ["AdditionalChannel"]
                }
            }
        },
        channelGroups: {
            ...hierarchyConfig.channelGroups,
            AdditionalGroup: ["AdditionalChannel"],
            UnavailableGroup: ["UnavailableChannel"]
        }
    };

    test("includes applicable channel groups in valid alternatives", () => {
        expect(() =>
            resolve(
                {
                    business: "Allianz",
                    brand: "AZO",
                    product: "Motor",
                    channel: "AdditionalChannel"
                },
                { configuration }
            )
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_HIERARCHY_RELATIONSHIP",
                details: expect.objectContaining({
                    validAlternatives: "DJ, CTM, CNF, GoCo, MSM, PCW"
                })
            })
        );
    });

    test("excludes channel groups without applicable members", () => {
        expect(() =>
            resolve(
                {
                    business: "Partnership",
                    brand: "AUDI",
                    product: "Motor",
                    channel: "AdditionalGroup"
                },
                { configuration }
            )
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_HIERARCHY_RELATIONSHIP",
                details: expect.objectContaining({
                    validAlternatives: "DJ"
                })
            })
        );
    });

    test("excludes globally unavailable channel groups", () => {
        expect(() =>
            resolve(
                {
                    business: "Allianz",
                    brand: "AZO",
                    channel: "UnavailableGroup"
                },
                { configuration }
            )
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_HIERARCHY_PARAMETER"
            })
        );
    });
});
