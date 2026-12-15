import type ExcelJS from "exceljs";

import { dataConfig } from "@config/execution/data.config";
import { generateDataJsonFromWorkbook } from "../generation/data-json-generator";
import type {
    DataContext,
    GeneratedDataFile,
    GeneratedTestCase
} from "../types/generated-data.types";
import type { DataMode, ProductSchema } from "../types/dataLayer.types";
import { validateDataJson } from "./data-json-validation";
import { createValidationReport } from "./validation.types";
import type { DataValidationReport } from "./validation.types";
import { createValidationIssue } from "./validation-rules";

export type DataValidationRequest =
    | {
          readonly source: "workbook";
          readonly workbook: ExcelJS.Workbook;
          readonly workbookPath: string;
          readonly schema: ProductSchema;
          readonly context: DataContext;
          readonly configuredChannels: readonly string[];
          readonly dataMode?: DataMode;
          readonly channel?: string;
      }
    | {
          readonly source: "json";
          readonly document: unknown;
          readonly schema: ProductSchema;
          readonly context: DataContext;
          readonly configuredChannels: readonly string[];
          readonly dataMode?: DataMode;
          readonly channel?: string;
      };

export interface DataValidationExecutionResult {
    readonly report: DataValidationReport;
    readonly validCasesByChannel: Readonly<Record<string, readonly GeneratedTestCase[]>>;
    /** In-memory candidates only; writing and archiving belong to the caller. */
    readonly generatedFiles: Readonly<Record<string, GeneratedDataFile>>;
}

/** Execute the registered Data Layer validations for workbook or JSON input. */
export function executeDataValidation(
    request: DataValidationRequest
): DataValidationExecutionResult {
    if (request.source === "workbook") {
        const generated = generateDataJsonFromWorkbook(request);
        return Object.freeze({
            report: generated.report,
            validCasesByChannel: casesByChannel(generated.files),
            generatedFiles: generated.files
        });
    }

    const validated = validateDataJson(
        request.document,
        request.schema,
        request.configuredChannels,
        request.context,
        request.dataMode ?? dataConfig.defaultDataMode
    );
    const issues = [...validated.report.issues];
    const channelMismatches =
        request.channel === undefined
            ? []
            : validated.validTestCases.filter(
                  ({ testInfo }) =>
                      testInfo.channel.toLowerCase() !== request.channel?.toLowerCase()
              );
    if (channelMismatches.length > 0) {
        const matchingCaseCount = validated.validTestCases.length - channelMismatches.length;
        const channelMismatch = channelMismatches[0];
        const issue = createValidationIssue(
            "DATA_JSON_CHANNEL_MISMATCH",
            {
                message: "A channel-specific data JSON contains a case for a different channel.",
                caseId: channelMismatch.testCaseId,
                channel: channelMismatch.testInfo.channel,
                expectedChannel: request.channel,
                mismatchedCaseCount: channelMismatches.length,
                matchingCaseCount
            },
            { allCasesMismatch: matchingCaseCount === 0 }
        );
        if (issue) issues.push(issue);
    }

    const report = createValidationReport(
        issues,
        validated.report.validCaseIds,
        validated.report.excludedCaseIds
    );
    const validCasesByChannel = report.hasBlockingErrors
        ? Object.freeze({})
        : groupCasesByChannel(validated.validTestCases);
    return Object.freeze({
        report,
        validCasesByChannel,
        generatedFiles: Object.freeze({})
    });
}

function casesByChannel(
    files: Readonly<Record<string, GeneratedDataFile>>
): Readonly<Record<string, readonly GeneratedTestCase[]>> {
    return Object.freeze(
        Object.fromEntries(
            Object.entries(files).map(([channel, file]) => [channel, file.testCases])
        )
    );
}

function groupCasesByChannel(
    testCases: readonly GeneratedTestCase[]
): Readonly<Record<string, readonly GeneratedTestCase[]>> {
    const grouped = new Map<string, GeneratedTestCase[]>();
    for (const testCase of testCases) {
        const channel = testCase.testInfo.channel;
        const cases = grouped.get(channel) ?? [];
        cases.push(testCase);
        grouped.set(channel, cases);
    }
    return Object.freeze(
        Object.fromEntries([...grouped].map(([channel, cases]) => [channel, Object.freeze(cases)]))
    );
}
