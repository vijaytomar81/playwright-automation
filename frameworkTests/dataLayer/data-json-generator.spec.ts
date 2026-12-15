import ExcelJS from "exceljs";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";

import { motorSchema } from "@data/schemas/motor/schema";
import { homeSchema } from "@data/schemas/home/schema";
import { validateDataJson } from "@data/validation/data-json-validation";
import { validateDataJsonFile } from "@data/validation/data-json-file-validation";
import { executeDataValidation } from "@data/validation/validation-executor";
import { generateDataJsonFromWorkbook } from "@data/generation/data-json-generator";
import { generateCombination } from "@data/generation/workbook-combination-generator";
import { buildExcelTemplate } from "@data/generation/excel-template-generator";
import { createTemplateFieldRows } from "@data/utils/template-field-rows";
import { resolveDataWorkbookTargets } from "@data/utils/data-workbook-discovery";
import { resolveDataHierarchyScopes } from "@data/utils/hierarchy-channels";
import {
    validateExcelExecutionMetadata,
    validateRepeatedSectionCount
} from "@data/validation/case-value-validation";
import type { DataContext } from "@data/types/generated-data.types";
import type { DataMode } from "@data/types/dataLayer.types";
import { schemaPathLabels } from "@data/utils/schema-labels";
import { testInfoSchema } from "@data/schemas/common/groups";

const context: DataContext = {
    business: "Allianz",
    brand: "AZO",
    product: "Motor"
};

test.describe("schema-driven Data Layer generation and validation", () => {
    test("routes cases by effective channel, applies typed defaults, and honors repeat counts", () => {
        const workbook = buildExcelTemplate({
            product: "Motor",
            channels: ["DJ", "CTM"],
            caseColumns: 3
        });
        const dj = requireSheet(workbook, "DJ");
        requireSheet(workbook, "CTM");

        setField(dj, "testInfo.channel", 4, "CTM");
        setField(dj, "testInfo.executionFlag", 5, "N");
        setField(dj, "testInfo.executionCount", 5, "");
        setField(dj, "testInfo.executionCount", 6, 0);
        setField(dj, "PolicyHolder.Claims.TotalClaims", 4, 2);
        setField(dj, "PolicyHolder.Claims.ClaimsFlag", 4, "Y");
        setField(dj, "PolicyHolder.Claims1.Type", 4, "Accident");
        setField(dj, "PolicyHolder.Claims2.Type", 4, "Theft");
        setField(dj, "PolicyHolder.Claims3.Type", 4, "Ignored extra claim");

        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ", "CTM"]
        });

        expect(Object.keys(generated.files).sort()).toEqual(["CTM", "DJ"]);
        const ctmCases = generated.files.CTM.testCases;
        expect(ctmCases.map((item) => item.testCaseId)).toEqual([
            "CTM_MOT001",
            "CTM_MOT001_01",
            "CTM_MOT002",
            "CTM_MOT003"
        ]);
        expect(ctmCases[0].testInfo).toMatchObject({
            channel: "CTM",
            browser: "",
            executionFlag: true,
            executionCount: 1
        });
        expect(generated.files.CTM.totalTestCase).toBe(ctmCases.length);
        expect(ctmCases[0].testMetaData).toEqual({
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            worksheetName: "DJ",
            columnLetter: "D",
            CaseId: "MOT001"
        });
        expect(ctmCases[0].data.policyHolderClaims).toHaveLength(2);
        expect(
            (ctmCases[0].data.policyHolderClaims as Array<Record<string, unknown>>).map(
                (claim) => claim.type
            )
        ).toEqual(["Accident", "Theft"]);
        expect(ctmCases[1].testInfo.executionFlag).toBe(true);
        expect(generated.files.DJ.testCases.map((item) => item.testCaseId)).toEqual(["DJ_MOT002"]);
        expect(generated.files.DJ.testCases[0].testInfo).toMatchObject({
            executionFlag: false,
            executionCount: 1
        });
        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_CASE_ID_DUPLICATE_SUFFIXED",
                severity: "warning",
                excludesCase: false
            })
        );
        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({ code: "DATA_EXECUTION_COUNT_INVALID", excludesCase: true })
        );
        expect(generated.report.issues).not.toContainEqual(
            expect.objectContaining({ code: "DATA_REPEAT_COUNT_MISMATCH" })
        );
        expect(generated.report.excludedCaseIds).toContain("MOT003");
    });

    test("accepts blank or configured case browsers and excludes invalid Excel values", () => {
        const workbook = buildExcelTemplate({ product: "Motor", channels: ["DJ"], caseColumns: 3 });
        const dj = requireSheet(workbook, "DJ");
        setField(dj, "testInfo.browser", 4, "Safari");
        setField(dj, "testInfo.browser", 5, " Firefox ");

        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ"]
        });

        expect(generated.files.DJ.testCases.map(({ testInfo }) => testInfo.browser)).toEqual([
            "firefox",
            ""
        ]);
        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_CASE_BROWSER_INVALID",
                severity: "warning",
                caseId: "MOT001",
                excludesCase: true
            })
        );
    });

    test("builds toolBasedData from the PCW payload while retaining common sections", () => {
        const workbook = buildExcelTemplate({
            product: "Motor",
            dataMode: "toolBasedData",
            channels: ["CTM"],
            caseColumns: 1
        });
        const ctm = requireSheet(workbook, "CTM");
        setField(ctm, "pcwMessage.format", 4, "JSON", "toolBasedData");
        setField(ctm, "pcwMessage.payload", 4, '{"quote":{"vehicle":"car"}}', "toolBasedData");
        setField(ctm, "PaymentDetails.PaymentMode", 4, "Card", "toolBasedData");

        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/toolBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["CTM"],
            dataMode: "toolBasedData"
        });

        const testCase = generated.files.CTM.testCases[0];
        expect(testCase.data).toMatchObject({
            pcwMessage: { format: "JSON", payload: '{"quote":{"vehicle":"car"}}' },
            paymentDetails: { paymentMode: "Card" }
        });
        expect(testCase.data).not.toHaveProperty("carDetails");
        expect(testCase.data).not.toHaveProperty("policyHolder");
        expect(generated.report.hasBlockingErrors).toBe(false);
    });

    test("reports only channel errors when every tool-based case has an empty payload", () => {
        const workbook = buildExcelTemplate({
            product: "Motor",
            dataMode: "toolBasedData",
            channels: ["CTM"],
            caseColumns: 1
        });
        const ctm = requireSheet(workbook, "CTM");
        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/toolBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["CTM"],
            dataMode: "toolBasedData"
        });
        const payloadRowNumber =
            createTemplateFieldRows(motorSchema, "toolBasedData").findIndex(
                ({ schemaPath }) => schemaPath === "pcwMessage.payload"
            ) + 2;

        expect(generated.files).toEqual({});
        expect(generated.report.issues).not.toContainEqual(
            expect.objectContaining({ code: "DATA_TOOL_PAYLOAD_EMPTY" })
        );
        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_TOOL_NO_PAYLOAD_CASES",
                severity: "error",
                channel: "CTM",
                caseCount: 1,
                schemaPath: "pcwMessage.payload",
                relatedLocations: [
                    expect.objectContaining({
                        sheetName: "CTM",
                        caseId: "CTM_MOT001",
                        cellAddress: `D${payloadRowNumber}`
                    })
                ],
                excludesCase: true
            })
        );
        expect(generated.report.excludedCaseIds).toEqual(["CTM_MOT001"]);
        expect(generated.report.hasBlockingErrors).toBe(true);

        setField(ctm, "pcwMessage.format", 4, "JSON", "toolBasedData");
        setField(ctm, "pcwMessage.payload", 4, '{"quote":{}}', "toolBasedData");
        const validGeneration = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/toolBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["CTM"],
            dataMode: "toolBasedData"
        });
        const validFile = validGeneration.files.CTM;
        const validCase = validFile.testCases[0];
        const invalidFile = {
            ...validFile,
            testCases: [
                {
                    ...validCase,
                    data: {
                        ...validCase.data,
                        pcwMessage: { format: "JSON", payload: "   " }
                    }
                }
            ]
        };
        const reusedValidation = validateDataJson(
            invalidFile,
            motorSchema,
            ["CTM"],
            context,
            "toolBasedData"
        );
        expect(reusedValidation.report.issues).not.toContainEqual(
            expect.objectContaining({ code: "DATA_TOOL_PAYLOAD_EMPTY" })
        );
        expect(reusedValidation.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_TOOL_NO_PAYLOAD_CASES",
                severity: "error",
                relatedLocations: [
                    expect.objectContaining({ caseId: "CTM_MOT001", columnLetter: "D" })
                ]
            })
        );
        expect(reusedValidation.report.hasBlockingErrors).toBe(true);
        expect(reusedValidation.validTestCases).toHaveLength(0);
    });

    test("keeps valid payload cases and applies shared Test Info rules in tool-based data", () => {
        const workbook = buildExcelTemplate({
            product: "Motor",
            dataMode: "toolBasedData",
            channels: ["CTM"],
            caseColumns: 3
        });
        const ctm = requireSheet(workbook, "CTM");
        setField(ctm, "pcwMessage.payload", 5, '{"quote":{"vehicle":"car"}}', "toolBasedData");
        setField(ctm, "PaymentDetails.PaymentMode", 5, "Card", "toolBasedData");
        setField(ctm, "testInfo.browser", 6, "Safari", "toolBasedData");
        setField(ctm, "pcwMessage.payload", 6, '{"quote":{"vehicle":"van"}}', "toolBasedData");

        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/toolBasedData/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["CTM"],
            dataMode: "toolBasedData"
        });

        expect(generated.files.CTM.testCases).toHaveLength(1);
        expect(generated.files.CTM.testCases[0]).toMatchObject({
            testCaseId: "CTM_MOT002",
            data: {
                pcwMessage: { payload: '{"quote":{"vehicle":"car"}}' },
                paymentDetails: { paymentMode: "Card" }
            }
        });
        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_TOOL_PAYLOAD_EMPTY",
                severity: "warning",
                caseId: "CTM_MOT001",
                excludesCase: true
            })
        );
        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_CASE_BROWSER_INVALID",
                severity: "warning",
                caseId: "MOT003",
                excludesCase: true
            })
        );
        expect(generated.report.issues).not.toContainEqual(
            expect.objectContaining({ code: "DATA_TOOL_NO_PAYLOAD_CASES" })
        );
        expect(generated.report.hasBlockingErrors).toBe(false);
    });

    test("writes a valid channel file while skipping a tool channel with no payload cases", async () => {
        const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "data-layer-tool-mode-"));
        try {
            const resolvedScope = requireConfiguredAzoMotorScope();
            const channels = Object.freeze(["CTM", "CNF"]);
            const scope = Object.freeze({
                ...resolvedScope,
                channels,
                selectedChannels: channels
            });
            const inputRoot = path.join(temporaryRoot, "input");
            const outputRoot = path.join(temporaryRoot, "output");
            const target = requireDataWorkbookTarget(inputRoot, scope, channels);

            const workbook = buildExcelTemplate({
                product: "Motor",
                dataMode: "toolBasedData",
                channels,
                caseColumns: 1
            });
            setField(
                requireSheet(workbook, "CNF"),
                "pcwMessage.payload",
                4,
                '{"quote":{"vehicle":"car"}}',
                "toolBasedData"
            );
            await mkdir(path.dirname(target.workbookPath), { recursive: true });
            await workbook.xlsx.writeFile(target.workbookPath);

            const issues: import("@data/validation/validation.types").DataValidationIssue[] = [];
            const generatedFiles: Array<Readonly<Record<string, string>>> = [];
            const workbookOutputs: Array<{ workbookPath: string; outputPath: string }> = [];
            const combinationFailed = await generateCombination(
                [
                    {
                        scope,
                        product: "Motor",
                        workbookPath: target.workbookPath,
                        rootPair: { outputRoot },
                        target
                    }
                ],
                { dataMode: "toolBasedData" },
                issues,
                generatedFiles,
                workbookOutputs
            );

            expect(combinationFailed).toBe(false);
            expect(issues).toContainEqual(
                expect.objectContaining({
                    code: "DATA_TOOL_NO_PAYLOAD_CASES",
                    severity: "error",
                    channel: "CTM",
                    workbookPath: path
                        .relative(process.cwd(), target.workbookPath)
                        .split(path.sep)
                        .join("/"),
                    product: "Motor",
                    dataMode: "toolBasedData"
                })
            );
            expect(generatedFiles.map(({ channel }) => channel)).toEqual(["CNF"]);
            expect(workbookOutputs).toEqual([
                {
                    workbookPath: path
                        .relative(process.cwd(), target.workbookPath)
                        .split(path.sep)
                        .join("/"),
                    outputPath: generatedFiles[0].path
                }
            ]);

            const outputDirectory = path.join(
                outputRoot,
                "toolBasedData",
                "Allianz",
                "AZO",
                "Motor"
            );
            expect(await readdir(outputDirectory)).toEqual(["AZO_Motor_CNF_TestData.json"]);
            const generated = JSON.parse(
                await readFile(path.join(outputDirectory, "AZO_Motor_CNF_TestData.json"), "utf8")
            ) as {
                readonly totalTestCase: number;
                readonly testCases: readonly { testCaseId: string }[];
            };
            expect(generated.totalTestCase).toBe(1);
            expect(generated.testCases.map(({ testCaseId }) => testCaseId)).toEqual(["CNF_MOT001"]);
        } finally {
            await rm(temporaryRoot, { recursive: true, force: true });
        }
    });

    test("filters to a requested channel while reading cases from every channel sheet", () => {
        const workbook = buildExcelTemplate({
            product: "Motor",
            channels: ["DJ", "CTM"],
            caseColumns: 3
        });
        const dj = requireSheet(workbook, "DJ");
        setField(dj, "testInfo.channel", 4, "CTM");

        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ", "CTM"],
            channel: "DJ"
        });

        expect(Object.keys(generated.files)).toEqual(["DJ"]);
        expect(generated.files.DJ.testCases.map((item) => item.testCaseId)).toEqual([
            "DJ_MOT002",
            "DJ_MOT003"
        ]);
    });

    test("warns and skips a requested channel when no valid cases are assigned to it", () => {
        const workbook = buildExcelTemplate({
            product: "Motor",
            channels: ["DJ", "CTM"],
            caseColumns: 1
        });
        const dj = requireSheet(workbook, "DJ");
        setField(dj, "testInfo.channel", 4, "CTM");

        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ", "CTM"],
            channel: "DJ"
        });

        expect(generated.files).toEqual({});
        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_CHANNEL_NO_VALID_CASES",
                severity: "warning"
            })
        );
        expect(generated.report.hasBlockingErrors).toBe(false);
    });

    test("ignores invalid channel values on unrelated sheets for a requested channel", () => {
        const workbook = buildExcelTemplate({
            product: "Motor",
            channels: ["DJ", "CNF"],
            caseColumns: 1
        });
        const cnf = requireSheet(workbook, "CNF");
        setField(cnf, "testInfo.channel", 4, "CNF_OLD");

        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ", "CNF"],
            channel: "DJ"
        });

        expect(generated.files.DJ.testCases.map(({ testCaseId }) => testCaseId)).toEqual([
            "DJ_MOT001"
        ]);
        expect(generated.report.issues).not.toContainEqual(
            expect.objectContaining({ code: "DATA_CASE_CHANNEL_INVALID", sheetName: "CNF" })
        );
        expect(generated.report.hasBlockingErrors).toBe(false);
    });

    test("reports a blocking channel error for an invalid case on the requested channel sheet", () => {
        const workbook = buildExcelTemplate({
            product: "Motor",
            channels: ["DJ", "CNF"],
            caseColumns: 1
        });
        const cnf = requireSheet(workbook, "CNF");
        setField(cnf, "testInfo.channel", 4, "CNF_OLD");

        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ", "CNF"],
            channel: "CNF"
        });

        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_CASE_CHANNEL_INVALID",
                severity: "error",
                sheetName: "CNF",
                caseId: "MOT001"
            })
        );
        expect(generated.report.hasBlockingErrors).toBe(true);
    });

    test("ignores non-channel tabs and warns for missing channels while processing configured tabs", () => {
        const workbook = buildExcelTemplate({
            product: "Motor",
            channels: ["DJ", "CTM", "MSM"],
            caseColumns: 3
        });
        const renamedDj = requireSheet(workbook, "DJ");
        renamedDj.name = "DJ_OLD";
        const ctm = requireSheet(workbook, "CTM");
        setField(ctm, "testInfo.channel", 4, "CNF");

        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ", "CTM", "CNF", "MSM"]
        });

        expect(Object.keys(generated.files).sort()).toEqual(["CNF", "CTM", "MSM"]);
        expect(generated.files.CNF.testCases).toContainEqual(
            expect.objectContaining({
                testCaseId: "CNF_MOT001",
                testMetaData: expect.objectContaining({ worksheetName: "CTM" })
            })
        );
        expect(generated.files.CTM.testCases.map(({ testCaseId }) => testCaseId)).toEqual([
            "CTM_MOT002",
            "CTM_MOT003"
        ]);
        expect(generated.report.issues).not.toContainEqual(
            expect.objectContaining({ sheetName: "DJ_OLD" })
        );
        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_CHANNEL_SHEET_MISSING",
                sheetName: "DJ",
                severity: "warning"
            })
        );
        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_CHANNEL_SHEET_MISSING",
                sheetName: "CNF",
                severity: "warning"
            })
        );
        expect(generated.report.hasBlockingErrors).toBe(false);
    });

    test("errors when a product workbook has no configured channel worksheet", () => {
        const workbook = buildExcelTemplate({ product: "Motor", channels: ["DJ", "CTM"] });
        requireSheet(workbook, "DJ").name = "DJ_OLD";
        requireSheet(workbook, "CTM").name = "CTM_OLD";

        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ", "CTM"]
        });

        expect(generated.files).toEqual({});
        expect(generated.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_WORKBOOK_NO_CONFIGURED_CHANNELS",
                severity: "error"
            })
        );
        expect(generated.report.hasBlockingErrors).toBe(true);
    });

    test("reports one workbook error when no configured sheets are present", async () => {
        const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "data-layer-no-sheets-"));
        try {
            const resolvedScope = requireConfiguredAzoMotorScope();
            const channels = Object.freeze(["DJ", "CTM"]);
            const scope = Object.freeze({ ...resolvedScope, channels, selectedChannels: channels });
            const inputRoot = path.join(temporaryRoot, "input");
            const target = requireDataWorkbookTarget(inputRoot, scope, channels);
            const workbook = buildExcelTemplate({ product: "Motor", channels });
            requireSheet(workbook, "DJ").name = "DJ_OLD";
            requireSheet(workbook, "CTM").name = "CTM_OLD";
            await mkdir(path.dirname(target.workbookPath), { recursive: true });
            await workbook.xlsx.writeFile(target.workbookPath);
            const issues: import("@data/validation/validation.types").DataValidationIssue[] = [];
            const files: Array<Readonly<Record<string, string>>> = [];
            await generateCombination(
                [
                    {
                        scope,
                        product: "Motor",
                        workbookPath: target.workbookPath,
                        rootPair: { outputRoot: temporaryRoot },
                        target
                    }
                ],
                { dataMode: "formBasedData" },
                issues,
                files
            );
            expect(issues.map(({ code }) => code)).toEqual([
                "DATA_WORKBOOK_NO_CONFIGURED_CHANNELS"
            ]);
            expect(issues[0].workbookPath).toBe(
                path.relative(process.cwd(), target.workbookPath).split(path.sep).join("/")
            );
            expect(issues[0].expectedChannels).toEqual(["DJ", "CTM"]);
            expect(files).toEqual([]);

            requireSheet(workbook, "DJ_OLD").name = "AZO_DJ";
            await workbook.xlsx.writeFile(target.workbookPath);
            const customTarget = {
                ...target,
                rule: { ...target.rule, worksheetName: "AZO_{channel}" }
            };
            issues.length = 0;
            await generateCombination(
                [
                    {
                        scope,
                        product: "Motor",
                        workbookPath: target.workbookPath,
                        rootPair: { outputRoot: temporaryRoot },
                        target: customTarget
                    }
                ],
                { dataMode: "formBasedData" },
                issues,
                files
            );
            expect(issues).toContainEqual(
                expect.objectContaining({
                    code: "DATA_CHANNEL_SHEET_MISSING",
                    channel: "CTM",
                    sheetName: "AZO_CTM"
                })
            );
        } finally {
            await rm(temporaryRoot, { recursive: true, force: true });
        }
    });

    test("validates generated JSON and excludes a case with incorrect execution types", () => {
        const workbook = buildExcelTemplate({ product: "Motor", channels: ["DJ"], caseColumns: 1 });
        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ"]
        });
        const valid = validateDataJson(generated.files.DJ, motorSchema, ["DJ"], context);
        expect(valid.report.hasBlockingErrors).toBe(false);
        expect(valid.validTestCases).toHaveLength(1);

        const wrongCaseCount = structuredClone(generated.files.DJ) as unknown as Record<
            string,
            unknown
        >;
        wrongCaseCount.totalTestCase = 20;
        const invalidCaseCount = validateDataJson(wrongCaseCount, motorSchema, ["DJ"], context);
        expect(invalidCaseCount.report.hasBlockingErrors).toBe(true);
        expect(invalidCaseCount.report.issues).toContainEqual(
            expect.objectContaining({ code: "JSON_TOTAL_TEST_CASE_INVALID", severity: "error" })
        );

        const malformed = structuredClone(generated.files.DJ) as unknown as {
            testCases: Array<{
                testCaseId: string;
                testInfo: Record<string, unknown>;
                testMetaData: { columnLetter: string };
            }>;
        };
        malformed.testCases[0].testInfo.executionFlag = "True";
        const invalid = validateDataJson(malformed, motorSchema, ["DJ"], context);
        expect(invalid.validTestCases).toHaveLength(0);
        expect(invalid.report.issues).toContainEqual(
            expect.objectContaining({ code: "JSON_EXECUTION_FLAG_INVALID", excludesCase: true })
        );

        malformed.testCases[0].testInfo.executionFlag = true;
        malformed.testCases[0].testInfo.browser = "safari";
        const invalidBrowser = validateDataJson(malformed, motorSchema, ["DJ"], context);
        expect(invalidBrowser.validTestCases).toHaveLength(0);
        expect(invalidBrowser.report.issues).toContainEqual(
            expect.objectContaining({ code: "JSON_CASE_BROWSER_INVALID", excludesCase: true })
        );

        malformed.testCases[0].testInfo.browser = "";
        malformed.testCases[0].testMetaData.columnLetter = "4";
        const invalidMetadata = validateDataJson(malformed, motorSchema, ["DJ"], context);
        expect(invalidMetadata.validTestCases).toHaveLength(0);
        expect(invalidMetadata.report.issues).toContainEqual(
            expect.objectContaining({ code: "JSON_TEST_METADATA_INVALID", excludesCase: true })
        );
    });

    test("warns on some channel-mismatched cases and errors when all cases mismatch", () => {
        const workbook = buildExcelTemplate({ product: "Motor", channels: ["DJ"], caseColumns: 1 });
        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ", "CTM"]
        });
        const djCase = generated.files.DJ.testCases[0];
        const ctmCase = {
            ...djCase,
            testCaseId: `CTM_${djCase.testMetaData.CaseId}`,
            testInfo: { ...djCase.testInfo, channel: "CTM" }
        };
        const mixedDocument = {
            ...generated.files.DJ,
            totalTestCase: 2,
            testCases: [djCase, ctmCase]
        };
        const mixed = executeDataValidation({
            source: "json",
            document: mixedDocument,
            schema: motorSchema,
            context,
            configuredChannels: ["DJ", "CTM"],
            channel: "DJ"
        });

        expect(mixed.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_JSON_CHANNEL_MISMATCH",
                severity: "warning",
                mismatchedCaseCount: 1,
                matchingCaseCount: 1
            })
        );
        expect(mixed.report.hasBlockingErrors).toBe(false);

        const allMismatched = executeDataValidation({
            source: "json",
            document: { ...mixedDocument, testCases: [ctmCase], totalTestCase: 1 },
            schema: motorSchema,
            context,
            configuredChannels: ["DJ", "CTM"],
            channel: "DJ"
        });
        expect(allMismatched.report.issues).toContainEqual(
            expect.objectContaining({
                code: "DATA_JSON_CHANNEL_MISMATCH",
                severity: "error",
                mismatchedCaseCount: 1,
                matchingCaseCount: 0
            })
        );
        expect(allMismatched.report.hasBlockingErrors).toBe(true);
    });

    test("uses the same typed execution schema and generation rules for Home", () => {
        const homeContext: DataContext = { ...context, product: "Home" };
        const workbook = buildExcelTemplate({ product: "Home", channels: ["DJ"], caseColumns: 3 });
        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Home_TestData.xlsx",
            schema: homeSchema,
            context: homeContext,
            configuredChannels: ["DJ"]
        });
        const file = generated.files.DJ;

        expect(homeSchema.fieldTypes).toEqual({
            "testInfo.executionFlag": "boolean",
            "testInfo.executionCount": "integer"
        });
        expect(homeSchema.groups.testInfo).toBe(testInfoSchema);
        expect(motorSchema.groups.testInfo).toBe(testInfoSchema);
        expect(file.testCases).toHaveLength(3);
        expect(file.testCases.map((item) => item.testInfo.executionFlag)).toEqual([
            true,
            true,
            true
        ]);
        expect(file.testCases.map((item) => item.testInfo.executionCount)).toEqual([1, 1, 1]);
        expect(validateDataJson(file, homeSchema, ["DJ"], homeContext).validTestCases).toHaveLength(
            3
        );
    });

    test("validates an existing JSON file through the same schema checks", async () => {
        const workbook = buildExcelTemplate({ product: "Motor", channels: ["DJ"], caseColumns: 1 });
        const generated = generateDataJsonFromWorkbook({
            workbook,
            workbookPath: "testData/templates/Allianz/AZO/AZO_Motor_TestData.xlsx",
            schema: motorSchema,
            context,
            configuredChannels: ["DJ"]
        });
        const folder = await mkdtemp(path.join(os.tmpdir(), "data-layer-json-"));
        const filePath = path.join(folder, "DJ.json");
        try {
            await writeFile(filePath, JSON.stringify(generated.files.DJ), "utf8");
            const result = await validateDataJsonFile(filePath, motorSchema, ["DJ"], context);
            expect(result.report.hasBlockingErrors).toBe(false);
            expect(result.validTestCases).toHaveLength(1);
        } finally {
            await rm(folder, { recursive: true, force: true });
        }
    });

    test("warns and excludes invalid execution or over-limit repeat values", () => {
        const invalidFlag = validateExcelExecutionMetadata("Yes", 1, { caseId: "MOT009" });
        const invalidCount = validateExcelExecutionMetadata("Y", "0", { caseId: "MOT009" });
        const group = requireMotorClaimsGroup();
        const overLimit = validateRepeatedSectionCount(4, "Y", group, { caseId: "MOT009" });
        const enabledEmpty = validateRepeatedSectionCount(0, "Y", group, { caseId: "MOT009" });

        expect(invalidFlag.issues[0]).toMatchObject({
            code: "DATA_EXECUTION_FLAG_INVALID",
            severity: "warning",
            excludesCase: true
        });
        expect(invalidCount.issues[0]).toMatchObject({ code: "DATA_EXECUTION_COUNT_INVALID" });
        expect(overLimit.issues[0]).toMatchObject({ code: "DATA_REPEAT_COUNT_INVALID" });
        expect(enabledEmpty.issues[0]).toMatchObject({
            code: "DATA_ENABLED_REPEAT_SECTION_EMPTY"
        });
    });
});

function setField(
    sheet: ExcelJS.Worksheet,
    schemaPath: string,
    caseColumn: number,
    value: string | number,
    dataMode: DataMode = "formBasedData"
): void {
    const labels = schemaPathLabels(schemaPath);
    const normalized = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
    const rowIndex = createTemplateFieldRows(motorSchema, dataMode).findIndex(
        (row) =>
            normalized(row.businessArea) === normalized(labels.businessArea) &&
            normalized(row.field) === normalized(labels.field)
    );
    if (rowIndex < 0) throw new Error(`Template is missing '${schemaPath}'.`);
    sheet.getCell(rowIndex + 2, caseColumn).value = value;
}

function requireSheet(workbook: ExcelJS.Workbook, name: string): ExcelJS.Worksheet {
    const sheet = workbook.getWorksheet(name);
    if (!sheet) throw new Error(`Expected generated worksheet '${name}'.`);
    return sheet;
}

function requireMotorClaimsGroup() {
    const group = motorSchema.repeatedGroups?.policyHolderClaims;
    if (!group) throw new Error("Motor claims schema is missing.");
    return group;
}

function requireConfiguredAzoMotorScope() {
    const scope = resolveDataHierarchyScopes({
        business: "Allianz",
        brand: "AZO",
        product: "Motor"
    })[0];
    if (!scope) throw new Error("Expected the configured AZO Motor scope.");
    return scope;
}

function requireDataWorkbookTarget(
    inputRoot: string,
    scope: ReturnType<typeof requireConfiguredAzoMotorScope>,
    channels: readonly string[]
) {
    const target = resolveDataWorkbookTargets(inputRoot, scope, channels)[0];
    if (!target) throw new Error("Expected a product-scoped workbook target.");
    return target;
}
