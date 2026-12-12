import path from "node:path";
import { spawnSync } from "node:child_process";

import { test, expect } from "@playwright/test";

import {
    clearConfigurationContext,
    clearRunContext
} from "@framework/execution/context/context-propagation";

const projectRoot = path.resolve(".");
const playwrightCli = require.resolve("@playwright/test/cli");

function runNativeListing(
    config: string,
    parameters: NodeJS.ProcessEnv = {},
    filters: readonly string[] = []
) {
    const environment = { ...process.env };

    for (const key of [
        "BUSINESS",
        "BRAND",
        "PRODUCT",
        "CHANNEL",
        "ENVIRONMENT",
        "BROWSER",
        "EXECUTION_MODE",
        "APPROACH",
        "REPEAT"
    ]) {
        delete environment[key];
    }

    clearConfigurationContext(environment);
    clearRunContext(environment);

    const result = spawnSync(
        process.execPath,
        [playwrightCli, "test", `--config=${config}`, "--list", "--reporter=list", ...filters],
        {
            cwd: projectRoot,
            env: {
                ...environment,
                ...parameters
            },
            encoding: "utf8",
            timeout: 60000,
            maxBuffer: 10 * 1024 * 1024
        }
    );

    if (result.error !== undefined) {
        throw result.error;
    }

    return {
        status: result.status,
        output: `${result.stdout}\n${result.stderr}`
    };
}

const oppositeApproaches: Readonly<Record<string, string>> = {
    specDriven: "dataDriven",
    dataDriven: "specDriven"
};

const validDiscoveryOutcomes = [
    {
        status: 1,
        empty: true,
        noTestsFound: true,
        populated: false,
        automationLayer: false,
        selectedApproach: false,
        dataPreparationFailed: false
    },
    {
        status: 0,
        empty: false,
        noTestsFound: false,
        populated: true,
        automationLayer: true,
        selectedApproach: true,
        dataPreparationFailed: false
    },
    {
        status: 1,
        empty: false,
        noTestsFound: false,
        populated: false,
        automationLayer: false,
        selectedApproach: false,
        dataPreparationFailed: true
    }
] as const;

test.describe("Native execution scope separation", () => {
    test("Discovers independent framework tests", () => {
        test.setTimeout(90000);

        const result = runNativeListing("playwright.framework.config.ts");

        expect(result.status).toBe(0);
        expect(result.output).toContain("frameworkTests");
        expect(result.output).not.toContain("automationLayer");
    });

    test("Discovers foundation tests through native file selection", () => {
        test.setTimeout(90000);

        const result = runNativeListing("playwright.framework.config.ts", {}, [
            "frameworkTests/foundation/"
        ]);

        expect(result.status).toBe(0);
        expect(result.output).toContain("playwright.spec.ts");
        expect(result.output).not.toContain("parameter-resolver.spec.ts");
        expect(result.output).not.toContain("execution-modes.spec.ts");
        expect(result.output).not.toContain("automationLayer");
    });

    for (const approach of ["specDriven", "dataDriven"]) {
        test(`Excludes framework tests from ${approach} business discovery`, () => {
            test.setTimeout(90000);

            const result = runNativeListing("playwright.config.ts", {
                BUSINESS: "Allianz",
                BRAND: "AZO",
                ENVIRONMENT: "TEST",
                APPROACH: approach,
                EXECUTION_MODE: "discovery"
            });

            expect(result.output).not.toContain("playwright.spec.ts");
            expect(result.output).not.toContain("parameter-resolver.spec.ts");
            expect(result.output).not.toContain("execution-modes.spec.ts");

            expect(result.output).not.toContain("frameworkTests");

            expect(result.output).not.toContain(oppositeApproaches[approach]);

            const actualOutcome = {
                status: result.status,
                empty: /Total:\s+0\s+tests?\b/.test(result.output),
                noTestsFound: result.output.includes("Error: No tests found"),
                populated: /Total:\s+[1-9]\d*\s+tests?\b/.test(result.output),
                automationLayer: result.output.includes("automationLayer"),
                selectedApproach: result.output.includes(approach),
                dataPreparationFailed: result.output.includes("DATA_PREPARATION_FAILED")
            };

            expect(validDiscoveryOutcomes).toContainEqual(actualOutcome);
        });
    }
});

test.describe("Native discovery parameter handling", () => {
    test("Allows framework discovery without business parameters", () => {
        test.setTimeout(90000);

        const result = runNativeListing(
            "playwright.framework.config.ts",
            {
                EXECUTION_MODE: "discovery"
            },
            ["frameworkTests/foundation/"]
        );

        expect(result.status).toBe(0);
        expect(result.output).toContain("playwright.spec.ts");
    });

    test("Preserves native discovery with an invalid execution browser", () => {
        test.setTimeout(90000);

        const result = runNativeListing(
            "playwright.framework.config.ts",
            {
                BROWSER: "unsupported",
                EXECUTION_MODE: "discovery"
            },
            ["frameworkTests/foundation/"]
        );

        expect(result.status).toBe(0);
        expect(result.output).toContain("playwright.spec.ts");
    });

    test("Rejects an unsupported execution approach", () => {
        test.setTimeout(90000);

        const result = runNativeListing("playwright.config.ts", {
            APPROACH: "unsupported"
        });

        expect(result.status).not.toBe(0);
        expect(result.output).toContain("INVALID_APPROACH");
    });

    test("Rejects an unsupported execution mode", () => {
        test.setTimeout(90000);

        const result = runNativeListing("playwright.config.ts", {
            EXECUTION_MODE: "unsupported"
        });

        expect(result.status).not.toBe(0);
        expect(result.output).toContain("INVALID_EXECUTION_MODE");
    });

    test("Rejects an unsupported business hierarchy", () => {
        test.setTimeout(90000);

        const result = runNativeListing("playwright.config.ts", {
            BUSINESS: "Unsupported",
            EXECUTION_MODE: "discovery"
        });

        expect(result.status).not.toBe(0);
        expect(result.output).toContain("INVALID_HIERARCHY_PARAMETER");
    });
});

test.describe("Native test selection and repetition", () => {
    test("Supports native grep selection", () => {
        test.setTimeout(90000);

        const result = runNativeListing("playwright.framework.config.ts", {}, [
            "frameworkTests/execution/integration/execution-modes.spec.ts",
            "--grep",
            "Supports native grep selection"
        ]);

        expect(result.status).toBe(0);
        expect(result.output).toContain("Total: 1 test");
    });

    test("Supports native repeat configuration without custom expansion", () => {
        test.setTimeout(90000);

        const result = runNativeListing(
            "playwright.framework.config.ts",
            {
                REPEAT: "3"
            },
            [
                "frameworkTests/execution/integration/execution-modes.spec.ts",
                "--grep",
                "Supports native grep selection"
            ]
        );

        expect(result.status).toBe(0);
        expect(result.output).toContain("Total: 3 tests");
    });
});
