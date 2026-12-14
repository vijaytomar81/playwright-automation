import { readFile } from "node:fs/promises";

import { dataConfig } from "@config/execution/data.config";
import type { DataContext } from "../types/generated-data.types";
import type { DataMode, ProductSchema } from "../types/dataLayer.types";
import type { DataValidationIssue } from "./validation.types";
import { createValidationReport } from "./validation.types";
import { recordValidationIssue } from "./validation-rules";
import { validateDataJson } from "./data-json-validation";
import type { JsonValidationResult } from "./data-json-validation";

/** Read and validate an existing JSON file before any test registration. */
export async function validateDataJsonFile(
    filePath: string,
    schema: ProductSchema,
    configuredChannels: readonly string[],
    expectedContext: DataContext,
    dataMode: DataMode = dataConfig.defaultDataMode
): Promise<JsonValidationResult> {
    let parsed: unknown;
    try {
        parsed = JSON.parse(await readFile(filePath, "utf8")) as unknown;
    } catch {
        const issues: DataValidationIssue[] = [];
        recordValidationIssue(issues, "JSON_FILE_UNREADABLE", {
            message: "The existing data JSON is missing, unreadable, or malformed."
        });
        return Object.freeze({
            report: createValidationReport(issues),
            validTestCases: Object.freeze([])
        });
    }
    return validateDataJson(parsed, schema, configuredChannels, expectedContext, dataMode);
}
