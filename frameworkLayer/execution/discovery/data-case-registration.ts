import { readFileSync } from "node:fs";
import path from "node:path";

import { discoveryConfig } from "@config/execution/discovery.config";
import type { TestApproach } from "@config/execution/execution.types";
import type { DataMode } from "@data/types/dataLayer.types";
import type { GeneratedDataFile, GeneratedTestCase } from "@data/types/generated-data.types";

import { FrameworkError } from "../errors/framework-error";
import { readPreparationState, type PreparedDataFile } from "../lifecycle/preparation-state";
import type { ResolvedHierarchyScope } from "../parameters/parameter.types";
import { findDiscoveryDirectory, resolveDiscoveryDirectories } from "./execution-registry";

export interface PreparedDataSelection {
    readonly projectRoot: string;
    readonly sourceFile: string;
    readonly hierarchy: ResolvedHierarchyScope;
    readonly approach: TestApproach;
    readonly dataMode: DataMode;
}

/** Resolve the already prepared JSON path for a native business test file. */
export function resolvePreparedDataFile(selection: PreparedDataSelection): PreparedDataFile {
    const relativeFile = path
        .relative(selection.projectRoot, path.resolve(selection.sourceFile))
        .split(path.sep)
        .join("/");
    const root = discoveryConfig.automationRoots.find(
        (candidate) => relativeFile.startsWith(`${candidate}/`)
    );
    if (root === undefined) {
        throw new FrameworkError({
            category: "discovery",
            code: "DATA_CASE_SOURCE_OUTSIDE_AUTOMATION_ROOT",
            message: "The business test file is outside the configured automation test root.",
            details: { sourceFile: relativeFile }
        });
    }

    const approachDirectories = resolveDiscoveryDirectories(
        selection.hierarchy,
        selection.approach,
        "",
        discoveryConfig.approachDirectories[selection.approach]
    );
    const directory = findDiscoveryDirectory(relativeFile.slice(root.length + 1), approachDirectories);
    if (directory === undefined) {
        throw new FrameworkError({
            category: "discovery",
            code: "DATA_CASE_HIERARCHY_NOT_FOUND",
            message: "The business test file does not match a selected hierarchy directory.",
            details: { sourceFile: relativeFile }
        });
    }

    const preparedFiles = readPreparationState()?.preparedDataFiles ?? [];
    const prepared = preparedFiles.find(
        (file) =>
            sameHierarchy(file, directory.hierarchy) &&
            file.dataMode === selection.dataMode
    );
    if (prepared === undefined) {
        throw new FrameworkError({
            category: "initialization",
            code: "PREPARED_DATA_FILE_NOT_FOUND",
            message: "No prepared Data Layer file matches the selected test hierarchy and data mode.",
            details: {
                sourceFile: relativeFile,
                dataMode: selection.dataMode
            }
        });
    }
    return prepared;
}

/** Read the prepared file after the Data Layer preparation lifecycle validated it. */
export function readPreparedTestCases(file: PreparedDataFile): readonly GeneratedTestCase[] {
    let parsed: unknown;
    try {
        parsed = JSON.parse(readFileSync(file.path, "utf8")) as unknown;
    } catch (cause) {
        throw new FrameworkError({
            category: "initialization",
            code: "PREPARED_DATA_FILE_UNREADABLE",
            message: "The prepared Data Layer file could not be read.",
            details: { path: file.path },
            cause
        });
    }

    if (!isGeneratedDataFile(parsed)) {
        throw new FrameworkError({
            category: "initialization",
            code: "PREPARED_DATA_FILE_INVALID",
            message: "The prepared Data Layer file has an invalid case structure.",
            details: { path: file.path }
        });
    }
    return parsed.testCases;
}

function sameHierarchy(
    file: PreparedDataFile,
    hierarchy: Readonly<Record<string, string>>
): boolean {
    return (
        file.business.toLowerCase() === hierarchy.business?.toLowerCase() &&
        file.brand.toLowerCase() === hierarchy.brand?.toLowerCase() &&
        file.product.toLowerCase() === hierarchy.product?.toLowerCase() &&
        file.channel.toLowerCase() === hierarchy.channel?.toLowerCase()
    );
}

function isGeneratedDataFile(value: unknown): value is GeneratedDataFile {
    if (typeof value !== "object" || value === null || !("testCases" in value)) return false;
    return (
        Array.isArray(value.testCases) &&
        value.testCases.every(isGeneratedTestCase)
    );
}

function isGeneratedTestCase(value: unknown): value is GeneratedTestCase {
    if (typeof value !== "object" || value === null) return false;
    return (
        "testCaseId" in value &&
        typeof value.testCaseId === "string" &&
        "testMetaData" in value &&
        typeof value.testMetaData === "object" &&
        value.testMetaData !== null &&
        "testInfo" in value &&
        typeof value.testInfo === "object" &&
        value.testInfo !== null &&
        "data" in value &&
        typeof value.data === "object" &&
        value.data !== null &&
        !Array.isArray(value.data)
    );
}
