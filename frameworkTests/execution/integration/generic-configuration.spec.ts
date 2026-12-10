import { test, expect } from "@playwright/test";
import path from "node:path";
import type {
    HierarchyConfiguration,
    ReportingConfiguration
} from "@config/execution/execution.types";
import {
    resolveHierarchy,
    buildHierarchyCombinations
} from "@framework/execution/parameters/hierarchy-resolver";
import { resolveDiscoveryDirectories } from "@framework/execution/discovery/execution-registry";
import { resolveArtifactPaths } from "@framework/execution/artifacts/artifact-paths";
import {
    createConfigurationContext,
    createRunIdentity
} from "@framework/execution/context/run-context";
import { frameworkRequirements } from "@framework/execution/parameters/parameter-resolver";
import { hierarchyConfig } from "@config/execution/hierarchy.config";
import { browserConfig } from "@config/execution/browser.config";
import { environmentConfig } from "@config/execution/environment.config";
import { executionConfig } from "@config/execution/execution.config";
import { playwrightSettings } from "@config/playwright.config";

const configuration = (
    levels: HierarchyConfiguration["levels"],
    tree: HierarchyConfiguration["tree"],
    groups: HierarchyConfiguration["groups"] = {}
) => ({
    levels,
    tree,
    groups
});

function resolve(config: HierarchyConfiguration, explicit: Readonly<Record<string, string>> = {}) {
    return resolveHierarchy({
        explicit,
        environment: {},
        defaults: {},
        configuration: config,
        hierarchyRequired: false
    });
}

const resolvedConfig = {
    hierarchy: hierarchyConfig,
    environment: environmentConfig,
    browser: browserConfig,
    execution: executionConfig,
    defaultRepeat: playwrightSettings.execution.repeatEach
};

test.describe("Configuration driven generic framework compatibility", () => {
    test("preserves the current Allianz combinations and channel group expansion", () => {
        const scope = resolve(hierarchyConfig, {
            business: "Allianz",
            brand: "AZO",
            channel: "PCW"
        });
        expect(scope.combinations).toHaveLength(8);
        expect(scope.levels).toEqual(["business", "brand", "product", "channel"]);
    });

    test("supports reordered, removed, additional and renamed hierarchy levels", () => {
        const reordered = configuration(
            [
                { name: "product", required: true },
                { name: "brand", required: false }
            ],
            { Motor: ["AZO"] }
        );
        expect(resolve(reordered, { product: "Motor" }).combinations[0]).toEqual({
            product: "Motor",
            brand: "AZO"
        });

        const extended = configuration(
            [
                { name: "division", required: true },
                { name: "brand", required: true },
                { name: "product", required: false },
                { name: "channel", required: false },
                { name: "region", required: false }
            ],
            { Retail: { AZO: { Motor: { Online: ["NL"] } } } }
        );
        expect(buildHierarchyCombinations(extended)[0]).toEqual({
            division: "Retail",
            brand: "AZO",
            product: "Motor",
            channel: "Online",
            region: "NL"
        });

        const renamed = configuration(
            [{ name: "portfolio", required: true }],
            ["Consumer", "Business"]
        );
        expect(resolve(renamed).combinations).toHaveLength(2);
        expect(resolve(renamed, { portfolio: "business" }).combinations).toEqual([
            { portfolio: "Business" }
        ]);
    });

    test("supports banking, retail, single level and zero level consumers", () => {
        const banking = configuration(
            [
                { name: "sector", required: true },
                { name: "line", required: true }
            ],
            { Banking: ["Loans", "Cards"] }
        );
        const retail = configuration(
            [
                { name: "banner", required: true },
                { name: "department", required: false }
            ],
            { Retail: ["Fresh", "Pantry"] }
        );
        const single = configuration([{ name: "tenant", required: true }], ["Example"]);
        const none = configuration([], {});
        expect(resolve(banking).combinations).toHaveLength(2);
        expect(resolve(retail).combinations[1]).toEqual({ banner: "Retail", department: "Pantry" });
        expect(resolve(single).levels).toEqual(["tenant"]);
        expect(resolve(none).combinations).toEqual([{}]);
    });

    test("rejects malformed configuration and mandatory omissions", () => {
        const duplicate = configuration(
            [
                { name: "tenant", required: true },
                { name: "tenant", required: false }
            ],
            { Example: ["Example"] }
        );
        expect(() => buildHierarchyCombinations(duplicate)).toThrow(/unique/);
        const required = configuration([{ name: "tenant", required: true }], ["Example"]);
        expect(() =>
            resolveHierarchy({
                explicit: {},
                environment: {},
                defaults: {},
                configuration: required,
                hierarchyRequired: true
            })
        ).toThrow(/Mandatory hierarchy parameter/);
        expect(() =>
            buildHierarchyCombinations(
                configuration([{ name: "tenant", required: true }], {
                    Example: { Nested: ["Example"] }
                })
            )
        ).toThrow(/depth/);
        const invalidRole = {
            levels: [{ name: "tenant", required: true, runIdentity: "unknown" }],
            tree: ["Example"],
            groups: {}
        } as unknown as HierarchyConfiguration;
        expect(() => buildHierarchyCombinations(invalidRole)).toThrow(/identity roles/);
    });

    test("derives discovery paths and report destinations from consumer settings", () => {
        const scope = resolve(
            configuration([{ name: "tenant", required: true }], { Bank: ["Bank"] })
        );
        expect(
            resolveDiscoveryDirectories(scope, "specDriven", "consumer/tests", "scenario")[0]
                .directory
        ).toBe("consumer/tests/Bank/scenario");
        const reports: ReportingConfiguration = {
            reportRoot: "artifacts/monthly",
            unspecifiedValue: "all",
            destinations: {
                frameworkErrors: "errors.json",
                html: "html",
                json: "run.json",
                junit: "run.xml",
                artifacts: "raw",
                allureResults: "allure-results",
                allureReport: "allure-report",
                evidenceReports: "evidence"
            }
        };
        const paths = resolveArtifactPaths({
            projectRoot: path.resolve("/tmp/generic-consumer"),
            runId: "Bank_20261210",
            reporting: reports
        });
        expect(paths.reportsRoot).toBe(path.resolve("/tmp/generic-consumer/artifacts/monthly"));
        expect(paths.nativeJson).toBe(
            path.resolve("/tmp/generic-consumer/artifacts/monthly/Bank_20261210/run.json")
        );
    });

    test("derives a consumer run identity from hierarchy level roles", () => {
        const hierarchy = configuration(
            [
                { name: "region", required: false, runIdentity: "include" },
                { name: "tenant", required: true, runIdentity: "include" }
            ],
            { North: ["Bank"] }
        );
        const context = createConfigurationContext({
            operationScope: "automation",
            inputs: { explicit: { tenant: "Bank", region: "North" }, environment: {} },
            requirements: frameworkRequirements,
            parameterConfiguration: { ...resolvedConfig, hierarchy }
        });
        const reports: ReportingConfiguration = {
            reportRoot: "run-reports",
            unspecifiedValue: "all",
            destinations: {
                frameworkErrors: "errors.json",
                html: "html",
                json: "run.json",
                junit: "run.xml",
                artifacts: "raw",
                allureResults: "allure-results",
                allureReport: "allure-report",
                evidenceReports: "evidence"
            }
        };
        expect(
            createRunIdentity(context, new Date("2026-12-10T00:00:00.000Z"), hierarchy, reports)
                .runId
        ).toBe("North_Bank_20261210_010000_000");
    });

    test("supports execution identity for a consumer with no hierarchy", () => {
        const hierarchy = configuration([], []);
        const context = createConfigurationContext({
            operationScope: "automation",
            inputs: { explicit: {}, environment: {} },
            requirements: frameworkRequirements,
            parameterConfiguration: { ...resolvedConfig, hierarchy }
        });
        const reports: ReportingConfiguration = {
            reportRoot: "run-reports",
            unspecifiedValue: "General",
            destinations: {
                frameworkErrors: "errors.json",
                html: "html",
                json: "run.json",
                junit: "run.xml",
                artifacts: "raw",
                allureResults: "allure-results",
                allureReport: "allure-report",
                evidenceReports: "evidence"
            }
        };
        expect(
            createRunIdentity(context, new Date("2026-12-10T00:00:00.000Z"), hierarchy, reports)
                .runId
        ).toMatch(/^General_20261210_/);
    });
});
