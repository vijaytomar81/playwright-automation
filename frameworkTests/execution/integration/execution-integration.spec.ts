import path from "node:path";
import { spawnSync } from "node:child_process";

import { test, expect } from "@playwright/test";

import {
    clearConfigurationContext,
    clearRunContext
} from "@framework/execution/context/context-propagation";

const projectRoot = path.resolve(".");
const playwrightCli = require.resolve("@playwright/test/cli");

interface NativeExecutionOptions {
    readonly config: string;
    readonly outputDirectory: string;
    readonly parameters?: NodeJS.ProcessEnv;
    readonly filters?: readonly string[];
}

function runNativeExecution(options: NativeExecutionOptions) {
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
        [
            playwrightCli,
            "test",
            `--config=${options.config}`,
            "--reporter=list",
            `--output=${options.outputDirectory}`,
            "--workers=1",
            ...(options.filters ?? [])
        ],
        {
            cwd: projectRoot,
            env: {
                ...environment,
                ...options.parameters
            },
            encoding: "utf8",
            timeout: 90000,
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

test.describe("Native business execution validation", () => {
    const scenarios = [
        {
            name: "missing hierarchy and environment",
            parameters: {},
            code: "MISSING_HIERARCHY_PARAMETER"
        },
        {
            name: "missing environment with partial hierarchy",
            parameters: {
                BUSINESS: "Allianz"
            },
            code: "MISSING_ENVIRONMENT"
        },
        {
            name: "missing mandatory environment",
            parameters: {
                BUSINESS: "Allianz",
                BRAND: "AZO"
            },
            code: "MISSING_ENVIRONMENT"
        },
        {
            name: "invalid hierarchy relationship",
            parameters: {
                BUSINESS: "Allianz",
                BRAND: "AUDI",
                ENVIRONMENT: "TEST"
            },
            code: "INVALID_HIERARCHY_RELATIONSHIP"
        },
        {
            name: "unsupported environment",
            parameters: {
                BUSINESS: "Allianz",
                BRAND: "AZO",
                ENVIRONMENT: "Unsupported"
            },
            code: "INVALID_ENVIRONMENT"
        }
    ] as const;

    for (const scenario of scenarios) {
        test(`Rejects ${scenario.name}`, ({}, testInfo) => {
            test.setTimeout(120000);

            const result = runNativeExecution({
                config: "playwright.config.ts",
                outputDirectory: testInfo.outputPath("native-output"),
                parameters: scenario.parameters
            });

            expect(result.status).not.toBe(0);
            expect(result.output).toContain(scenario.code);
        });
    }
});

test.describe("Native execution protection", () => {
    test("Rejects discovery mode when native execution is requested", ({}, testInfo) => {
        test.setTimeout(120000);

        const result = runNativeExecution({
            config: "playwright.framework.config.ts",
            outputDirectory: testInfo.outputPath("native-output"),
            parameters: {
                EXECUTION_MODE: "discovery"
            },
            filters: ["frameworkTests/foundation/"]
        });

        expect(result.status).not.toBe(0);

        expect(result.output).toContain("DISCOVERY_MODE_EXECUTION_NOT_ALLOWED");
    });

    test("Rejects an invalid execution browser before test execution", ({}, testInfo) => {
        test.setTimeout(120000);

        const result = runNativeExecution({
            config: "playwright.framework.config.ts",
            outputDirectory: testInfo.outputPath("native-output"),
            parameters: {
                BROWSER: "unsupported"
            },
            filters: ["frameworkTests/foundation/"]
        });

        expect(result.status).not.toBe(0);
        expect(result.output).toContain("INVALID_BROWSER");
    });

    test("Rejects invalid repeat configuration", ({}, testInfo) => {
        test.setTimeout(120000);

        const result = runNativeExecution({
            config: "playwright.framework.config.ts",
            outputDirectory: testInfo.outputPath("native-output"),
            parameters: {
                REPEAT: "0"
            },
            filters: ["frameworkTests/foundation/"]
        });

        expect(result.status).not.toBe(0);
        expect(result.output).toContain("INVALID_REPEAT");
    });

    test("Rejects business execution when no executable tests exist", ({}, testInfo) => {
        test.setTimeout(120000);

        const result = runNativeExecution({
            config: "playwright.config.ts",
            outputDirectory: testInfo.outputPath("native-output"),
            parameters: {
                BUSINESS: "Allianz",
                BRAND: "AZO",
                ENVIRONMENT: "TEST"
            },
            filters: ["__nonexistent_phase2_verification__.spec.ts"]
        });

        expect(result.status).not.toBe(0);
        expect(result.output).toMatch(/DATA_PREPARATION_FAILED|Error: No tests found/);
    });
});

test.describe("Native independent framework execution", () => {
    const parameterTest = "frameworkTests/execution/parameters/parameter-utils.spec.ts";

    test("Executes framework tests without business parameters", ({}, testInfo) => {
        test.setTimeout(120000);

        const result = runNativeExecution({
            config: "playwright.framework.config.ts",
            outputDirectory: testInfo.outputPath("native-output"),
            filters: [parameterTest]
        });

        expect(result.status).toBe(0);
        expect(result.output).toContain("passed");
    });

    test("Executes native repetitions without framework multiplication", ({}, testInfo) => {
        test.setTimeout(240000);

        const baseline = runNativeExecution({
            config: "playwright.framework.config.ts",
            outputDirectory: testInfo.outputPath("baseline-output"),
            filters: [parameterTest]
        });

        const repeated = runNativeExecution({
            config: "playwright.framework.config.ts",
            outputDirectory: testInfo.outputPath("repeated-output"),
            parameters: {
                REPEAT: "2"
            },
            filters: [parameterTest]
        });

        expect(baseline.status).toBe(0);
        expect(repeated.status).toBe(0);

        const baselineCount = baseline.output.match(/(\d+)\s+passed\b/);

        const repeatedCount = repeated.output.match(/(\d+)\s+passed\b/);

        expect(baselineCount).not.toBeNull();
        expect(repeatedCount).not.toBeNull();

        expect(Number(repeatedCount?.[1])).toBe(Number(baselineCount?.[1]) * 2);
    });
});
