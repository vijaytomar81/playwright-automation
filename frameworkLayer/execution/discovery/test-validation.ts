import path from "node:path";

import type { TestCase } from "@playwright/test/reporter";

import type { OperationScope } from "@config/execution/execution.types";
import { discoveryConfig } from "@config/execution/discovery.config";

import { FrameworkError } from "../errors/framework-error";

import type { ExecutionParameterInputs } from "../parameters/parameter.types";

import {
    createLogicalTestKey,
    readResolvedBrowserAnnotation,
    readTestMetadata,
    resolveTestMetadata
} from "./test-metadata";

import { findDiscoveryDirectory, type DiscoveryDirectory } from "./execution-registry";

/**
 * Normalize a native source file relative to the project root.
 */
export function normalizeTestSourceFile(projectRoot: string, sourceFile: string): string {
    if (!path.isAbsolute(projectRoot) || !path.isAbsolute(sourceFile)) {
        throw new FrameworkError({
            category: "discovery",
            code: "INVALID_TEST_SOURCE_PATH",
            message: "Project root and test source must be absolute paths."
        });
    }

    const relativeFile = path.relative(projectRoot, sourceFile);

    if (
        relativeFile.length === 0 ||
        relativeFile === ".." ||
        relativeFile.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relativeFile)
    ) {
        throw new FrameworkError({
            category: "discovery",
            code: "INVALID_TEST_SOURCE_LOCATION",
            message: "Test source must be located within the project root."
        });
    }

    return relativeFile.split(path.sep).join("/");
}

/**
 * Identify the operation scope owning a native test source.
 */
export function classifyTestSource(
    relativeFile: string,
    allowExternalSources = false
): OperationScope {
    if (discoveryConfig.automationRoots.some((root) => relativeFile.startsWith(`${root}/`))) {
        return "automation";
    }

    if (discoveryConfig.frameworkRoots.some((root) => relativeFile.startsWith(`${root}/`))) {
        return "framework";
    }

    if (allowExternalSources) {
        return "framework";
    }

    throw new FrameworkError({
        category: "discovery",
        code: "UNSUPPORTED_TEST_SOURCE",
        message: "Test source is outside the supported test layers.",
        details: { sourceFile: relativeFile }
    });
}

/**
 * Validate configured hierarchy metadata and native browser registration.
 */
function validateBusinessTest(
    test: TestCase,
    relativeFile: string,
    directories: readonly DiscoveryDirectory[],
    inputs: ExecutionParameterInputs
): string {
    const root = discoveryConfig.automationRoots.find((candidate) =>
        relativeFile.startsWith(`${candidate}/`)
    );
    const directory =
        root === undefined
            ? undefined
            : findDiscoveryDirectory(relativeFile.slice(root.length + 1), directories);

    if (directory === undefined) {
        throw new FrameworkError({
            category: "discovery",
            code: "UNEXPECTED_TEST_DIRECTORY",
            message: "Native test is outside the selected execution directories.",
            details: { sourceFile: relativeFile }
        });
    }

    const metadata = resolveTestMetadata(readTestMetadata(test.annotations), directory, test.id, inputs);
    const registeredBrowser = readResolvedBrowserAnnotation(test.annotations);
    const projectBrowser = test.parent.project()?.use.browserName;

    if (
        (registeredBrowser !== undefined && registeredBrowser !== projectBrowser) ||
        (projectBrowser !== undefined && typeof projectBrowser !== "string")
    ) {
        throw new FrameworkError({
            category: "discovery",
            code: "REGISTERED_BROWSER_MISMATCH",
            message: "Native browser registration does not match the browser selected for the test.",
            details: {
                nativeTestId: test.id,
                sourceFile: relativeFile,
                projectBrowser: projectBrowser ?? null,
                registeredBrowser: registeredBrowser ?? null
            }
        });
    }

    return createLogicalTestKey(metadata.identity);
}

/**
 * Determine whether native repetitions originate from
 * the same logical declaration.
 */
function isSameDeclaration(first: TestCase, current: TestCase): boolean {
    return (
        first.location.file === current.location.file &&
        first.location.line === current.location.line &&
        first.location.column === current.location.column &&
        readResolvedBrowserAnnotation(first.annotations) ===
            readResolvedBrowserAnnotation(current.annotations) &&
        JSON.stringify(first.titlePath()) === JSON.stringify(current.titlePath())
    );
}

/**
 * Inputs for direct native test suite validation.
 */
export interface TestValidationOptions {
    readonly projectRoot: string;
    readonly operationScope: OperationScope;
    readonly tests: readonly TestCase[];
    readonly directories: readonly DiscoveryDirectory[];
    readonly inputs: ExecutionParameterInputs;
    /** Permit a custom Playwright config to run project-local tests from any folder. */
    readonly allowExternalSources?: boolean;
}

/**
 * Validate selected native tests without constructing
 * a separate framework inventory.
 */
export function validateNativeTests(options: TestValidationOptions): void {
    const nativeIds = new Set<string>();
    const logicalIdentities = new Map<string, TestCase>();
    const logicalRepeatIdentities = new Set<string>();

    for (const test of options.tests) {
        const relativeFile = normalizeTestSourceFile(options.projectRoot, test.location.file);

        const scope = classifyTestSource(relativeFile, options.allowExternalSources);

        if (scope !== options.operationScope) {
            throw new FrameworkError({
                category: "discovery",
                code: "UNEXPECTED_TEST_SCOPE",
                message: "Native test does not belong to the selected operation scope.",
                details: {
                    sourceFile: relativeFile,
                    expectedScope: options.operationScope,
                    actualScope: scope
                }
            });
        }

        if (nativeIds.has(test.id)) {
            throw new FrameworkError({
                category: "discovery",
                code: "DUPLICATE_NATIVE_TEST_ID",
                message: "Duplicate native Playwright test identity detected.",
                details: {
                    nativeTestId: test.id,
                    sourceFile: relativeFile
                }
            });
        }

        nativeIds.add(test.id);

        if (scope === "framework") {
            readResolvedBrowserAnnotation(test.annotations);
            continue;
        }

        const key = validateBusinessTest(test, relativeFile, options.directories, options.inputs);

        const existing = logicalIdentities.get(key);
        const repeatKey = JSON.stringify([key, test.repeatEachIndex]);

        if (
            existing !== undefined &&
            (!isSameDeclaration(existing, test) || logicalRepeatIdentities.has(repeatKey))
        ) {
            throw new FrameworkError({
                category: "discovery",
                code: "DUPLICATE_LOGICAL_TEST_IDENTITY",
                message: "Duplicate logical test identity detected.",
                details: {
                    logicalIdentity: key,
                    firstSourceFile: normalizeTestSourceFile(
                        options.projectRoot,
                        existing.location.file
                    ),
                    duplicateSourceFile: relativeFile,
                    firstSourceLine: existing.location.line,
                    duplicateSourceLine: test.location.line
                }
            });
        }

        logicalRepeatIdentities.add(repeatKey);

        if (existing === undefined) {
            logicalIdentities.set(key, test);
        }
    }
}
