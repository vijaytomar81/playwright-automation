import path from "node:path";

import { test, expect } from "@playwright/test";

import {
    PLAYWRIGHT_ARTIFACTS_DIRECTORY,
    reportingConfig
} from "@config/execution/reporting.config";

import {
    resolveArtifactPaths,
    validateArtifactDestinations,
    validateNativeReporterDestinations
} from "@framework/execution/artifacts/artifact-paths";

import { FrameworkError } from "@framework/execution/errors/framework-error";

const projectRoot = path.resolve("verification-project");

const runId = "Framework_20261208_103000_000";

test.describe("Execution artifact paths", () => {
    test("Resolves the authoritative reports root", () => {
        const artifacts = resolveArtifactPaths({
            projectRoot,
            runId
        });

        expect(artifacts.reportsRoot).toBe(path.join(projectRoot, "reports"));
    });

    test("Resolves the run-specific directory", () => {
        const artifacts = resolveArtifactPaths({
            projectRoot,
            runId
        });

        expect(artifacts.runDirectory).toBe(path.join(projectRoot, "reports", runId));
    });

    test("Preserves configured native artifact names", () => {
        const artifacts = resolveArtifactPaths({
            projectRoot,
            runId
        });

        const reporting = reportingConfig.destinations;

        expect(artifacts.nativeJson).toBe(path.join(artifacts.runDirectory, reporting.json.path));

        expect(artifacts.nativeJunit).toBe(path.join(artifacts.runDirectory, reporting.junit.path));

        expect(artifacts.playwrightReport).toBe(
            path.join(artifacts.runDirectory, reporting.html.path)
        );

        expect(artifacts.testResults).toBe(
            path.join(artifacts.runDirectory, reporting.artifacts.path)
        );
    });

    test("Resolves framework-owned artifact names", () => {
        const artifacts = resolveArtifactPaths({
            projectRoot,
            runId
        });

        const expected = {
            frameworkErrorsJson: reportingConfig.destinations.frameworkErrors.path,
            allureResults: "allure-results",
            allureReport: "allure-report",
            evidenceReports: "evidence-reports",
            dataGenerationLogs: reportingConfig.destinations.dataGenerationLogs.path
        };

        for (const [key, name] of Object.entries(expected)) {
            expect(artifacts[key as keyof typeof expected]).toBe(
                path.join(artifacts.runDirectory, name)
            );
        }
        expect(
            path.join(artifacts.stagingDirectory, reportingConfig.destinations.frameworkErrors.path)
        ).toBe(
            path.join(
                projectRoot,
                "playwright-run-staging",
                artifacts.invocationId,
                reportingConfig.destinations.frameworkErrors.path
            )
        );
    });

    test("Groups project-root report files under the configured staging folder", () => {
        const { destinations } = reportingConfig;
        const fileDestinations = [
            destinations.json.path,
            destinations.junit.path,
            destinations.frameworkErrors.path,
            destinations.dataGenerationLogs.path
        ];

        expect(new Set(fileDestinations.map((destination) => path.dirname(destination)))).toEqual(
            new Set([PLAYWRIGHT_ARTIFACTS_DIRECTORY])
        );
    });

    test("Keeps every artifact within its run directory", () => {
        const artifacts = resolveArtifactPaths({
            projectRoot,
            runId
        });

        const { reportsRoot, runDirectory, stagingDirectory } = artifacts;

        expect(path.dirname(runDirectory)).toBe(reportsRoot);

        const stagingDestinations = Object.values(reportingConfig.destinations).map((destination) =>
            path.join(stagingDirectory, destination.path)
        );
        const runDestinations = [
            artifacts.activeRunMarker,
            artifacts.frameworkErrorsJson,
            artifacts.nativeJson,
            artifacts.nativeJunit,
            artifacts.playwrightReport,
            artifacts.testResults,
            artifacts.allureResults,
            artifacts.allureReport,
            artifacts.evidenceReports,
            artifacts.testData,
            artifacts.dataGenerationLogs
        ];

        for (const destination of stagingDestinations) {
            expect(path.relative(stagingDirectory, destination).startsWith("..")).toBe(false);
        }
        for (const destination of runDestinations) {
            expect(path.relative(runDirectory, destination).startsWith("..")).toBe(false);
        }
    });

    test("Produces distinct destinations for different runs", () => {
        const first = resolveArtifactPaths({
            projectRoot,
            runId: "run-first"
        });

        const second = resolveArtifactPaths({
            projectRoot,
            runId: "run-second"
        });

        expect(first.reportsRoot).toBe(second.reportsRoot);

        expect(first.runDirectory).not.toBe(second.runDirectory);

        expect(first.nativeJson).not.toBe(second.nativeJson);

        expect(first.testResults).not.toBe(second.testResults);

        expect(first.frameworkErrorsJson).not.toBe(second.frameworkErrorsJson);
    });

    test("Returns immutable artifact destinations", () => {
        const artifacts = resolveArtifactPaths({
            projectRoot,
            runId
        });

        expect(Object.isFrozen(artifacts)).toBe(true);
    });

    test("Rejects a relative project root", () => {
        const resolve = () =>
            resolveArtifactPaths({
                projectRoot: "relative-project",
                runId
            });

        expect(resolve).toThrow(FrameworkError);

        expect(resolve).toThrow(
            expect.objectContaining({
                code: "INVALID_PROJECT_ROOT"
            })
        );
    });

    const invalidRunIds = [
        { label: "empty", value: "" },
        { label: "current directory", value: "." },
        { label: "parent directory", value: ".." },
        { label: "forward slash traversal", value: "../outside" },
        { label: "backslash traversal", value: "..\\outside" },
        { label: "nested directory", value: "run/nested" },
        { label: "Unix absolute path", value: "/outside" },
        { label: "Windows absolute path", value: "C:\\outside" },
        { label: "leading whitespace", value: " run" },
        { label: "trailing whitespace", value: "run " },
        { label: "trailing period", value: "run." },
        { label: "reserved CON name", value: "CON" },
        { label: "reserved NUL name", value: "nul" },
        { label: "reserved COM name", value: "COM1" },
        { label: "reserved LPT name", value: "LPT9" },
        { label: "reserved name with extension", value: "CON.txt" },
        { label: "invalid wildcard", value: "run*" },
        { label: "invalid colon", value: "run:invalid" },
        { label: "embedded null", value: "run\0invalid" }
    ] as const;

    for (const invalid of invalidRunIds) {
        test(`Rejects unsafe run ID: ${invalid.label}`, () => {
            const resolve = () =>
                resolveArtifactPaths({
                    projectRoot,
                    runId: invalid.value
                });

            expect(resolve).toThrow(FrameworkError);

            expect(resolve).toThrow(
                expect.objectContaining({
                    code: "INVALID_ARTIFACT_PATH_SEGMENT"
                })
            );
        });
    }

    const validRunIds = ["run-001", "Run_002", "run.003", runId] as const;

    for (const valid of validRunIds) {
        test(`Accepts portable run ID: ${valid}`, () => {
            const artifacts = resolveArtifactPaths({
                projectRoot,
                runId: valid
            });

            expect(artifacts.runDirectory).toBe(path.join(projectRoot, "reports", valid));
        });
    }
});

test.describe("Artifact destination validation", () => {
    const options = { projectRoot, runId };

    test("Accepts authoritative artifact destinations", () => {
        const artifacts = resolveArtifactPaths(options);

        expect(() => validateArtifactDestinations(options, artifacts)).not.toThrow();
    });

    test("Rejects an inconsistent artifact destination", () => {
        const artifacts = {
            ...resolveArtifactPaths(options),
            nativeJson: path.join(projectRoot, "unexpected.json")
        };

        expect(() => validateArtifactDestinations(options, artifacts)).toThrow(
            expect.objectContaining({
                code: "INVALID_RUN_ARTIFACT_DESTINATION"
            })
        );
    });

    test("Accepts configured native reporter destinations", () => {
        expect(() => validateNativeReporterDestinations(projectRoot, {})).not.toThrow();
    });

    test("Accepts matching native reporter environment settings", () => {
        const reporting = reportingConfig.destinations;

        expect(() =>
            validateNativeReporterDestinations(projectRoot, {
                PLAYWRIGHT_HTML_OUTPUT_DIR: path.join(projectRoot, reporting.html.path),
                PLAYWRIGHT_JSON_OUTPUT_FILE: path.join(projectRoot, reporting.json.path),
                PLAYWRIGHT_JUNIT_OUTPUT_FILE: path.join(projectRoot, reporting.junit.path)
            })
        ).not.toThrow();
    });

    const reporterVariables = [
        "PLAYWRIGHT_HTML_OUTPUT_DIR",
        "PLAYWRIGHT_HTML_REPORT",
        "PLAYWRIGHT_JSON_OUTPUT_FILE",
        "PLAYWRIGHT_JUNIT_OUTPUT_FILE"
    ] as const;

    for (const variable of reporterVariables) {
        test(`Rejects conflicting reporter destination: ${variable}`, () => {
            expect(() =>
                validateNativeReporterDestinations(projectRoot, {
                    [variable]: path.join(projectRoot, "unexpected")
                })
            ).toThrow(
                expect.objectContaining({
                    code: "NATIVE_REPORTER_DESTINATION_OVERRIDE"
                })
            );
        });
    }
});
