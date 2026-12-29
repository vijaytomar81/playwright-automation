import { browserConfig } from "@config/execution/browser.config";
import type { BrowserName } from "@config/execution/execution.types";
import type { GeneratedTestCase, GeneratedTestInfo } from "@data/types/generated-data.types";

import { FrameworkError } from "../errors/framework-error";
import {
    readPreparedTestCases,
    resolvePreparedDataFile
} from "../discovery/data-case-registration";
import { requireConfigurationContext } from "../context/context-propagation";
import { resolveTestBrowser } from "../parameters/browser-resolver";

import { test as base, expect } from "./application-endpoints.fixture";

export interface EffectiveTestInfo extends GeneratedTestInfo {
    readonly browser: BrowserName;
    readonly executionFlag: boolean;
    readonly executionCount: number;
}

export type EffectiveTestCase = Omit<GeneratedTestCase, "testInfo"> & {
    readonly testInfo: EffectiveTestInfo;
};

export type TestDataMap = Readonly<Record<string, EffectiveTestCase>>;

interface DataCaseFixtures {
    readonly testCaseId: string;
    readonly testData: TestDataMap;
}

interface DataCaseOptions {
    readonly testCaseId: string;
}

/** Native Playwright tests with the prepared Data Layer case fixture. */
const nativeTest = base.extend<DataCaseFixtures & DataCaseOptions>({
    testCaseId: ["", { option: true }],

    testData: async ({ runContext, testCaseId }, use, testInfo) => {
        if (testCaseId === undefined || testCaseId.trim().length === 0) {
            throw new FrameworkError({
                category: "validation",
                code: "MISSING_DATA_TEST_CASE_ID",
                message:
                    "A test that consumes Data Layer data must set testCaseId with test.use().",
                details: { nativeTestId: testInfo.testId }
            });
        }

        const preparedFile = resolvePreparedDataFile({
            projectRoot: testInfo.config.rootDir,
            sourceFile: testInfo.file,
            hierarchy: runContext.resolvedParameters.hierarchy,
            approach: runContext.resolvedParameters.approach.value,
            dataMode: runContext.resolvedParameters.dataMode.value
        });
        const cases = readPreparedTestCases(preparedFile);
        const testData = normalizeTestCases(cases);
        const selectedCase = testData[testCaseId];

        if (selectedCase === undefined) {
            throw new FrameworkError({
                category: "validation",
                code: "DATA_TEST_CASE_NOT_FOUND",
                message: "The requested testCaseId was not found in the prepared channel data.",
                details: {
                    nativeTestId: testInfo.testId,
                    testCaseId,
                    channel: preparedFile.channel,
                    dataMode: preparedFile.dataMode
                }
            });
        }

        if (selectedCase.testInfo.executionFlag === false) {
            test.skip(true, `Data case '${testCaseId}' is disabled by executionFlag.`);
        }

        await use(testData);
    }
});

interface RegistrationScope {
    sourceFile?: string;
    testCaseId?: string;
}

let activeSourceFile: string | undefined;
const casesBySourceFile = new Map<string, TestDataMap>();
const registrationScopes: RegistrationScope[] = [{}];

function nativeRepeatWasSupplied(): boolean {
    return process.argv.some(
        (argument) => argument === "--repeat-each" || argument.startsWith("--repeat-each=")
    );
}

function registerNativeTests(args: unknown[]): unknown {
    const scope = registrationScopes.at(-1);
    const sourceFile = scope?.sourceFile ?? activeSourceFile;
    const caseId = scope?.testCaseId;
    const testCase =
        caseId === undefined ? undefined : casesBySourceFile.get(sourceFile ?? "")?.[caseId];
    const repetitions =
        testCase === undefined || nativeRepeatWasSupplied() ? 1 : testCase.testInfo.executionCount;
    const title = typeof args[0] === "string" ? args[0] : "Business journey";
    let result: unknown;

    for (let index = 1; index <= repetitions; index += 1) {
        const nativeArgs = [...args];
        if (repetitions > 1) nativeArgs[0] = `${title} (execution ${index}/${repetitions})`;
        result = Reflect.apply(nativeTest, nativeTest, nativeArgs);
    }
    return result;
}

/** Preserve the normal Playwright test API while registering native tests per case count. */
export const test = new Proxy(nativeTest as (...args: unknown[]) => unknown, {
    apply(_target, _thisArgument, args) {
        return registerNativeTests(args);
    },
    get(target, property, receiver) {
        if (property === "use") {
            return (options: DataCaseOptions & { readonly browserName?: BrowserName }) => {
                const scope = registrationScopes.at(-1);
                if (scope !== undefined) scope.testCaseId = options.testCaseId;
                return Reflect.apply(Reflect.get(target, property, receiver), target, [options]);
            };
        }

        if (property === "describe") {
            return (...args: unknown[]) => {
                let callbackIndex = -1;
                for (let index = args.length - 1; index >= 0; index -= 1) {
                    if (typeof args[index] === "function") {
                        callbackIndex = index;
                        break;
                    }
                }
                if (callbackIndex < 0) {
                    return Reflect.apply(Reflect.get(target, property, receiver), target, args);
                }
                const parent = registrationScopes.at(-1) ?? {};
                const callback = args[callbackIndex] as (...callbackArgs: unknown[]) => unknown;
                const wrappedArgs = [...args];
                wrappedArgs[callbackIndex] = (...callbackArgs: unknown[]) => {
                    registrationScopes.push({ ...parent });
                    try {
                        return callback(...callbackArgs);
                    } finally {
                        registrationScopes.pop();
                    }
                };
                return Reflect.apply(Reflect.get(target, property, receiver), target, wrappedArgs);
            };
        }

        const value = Reflect.get(target, property, receiver) as unknown;
        return typeof value === "function" ? value.bind(target) : value;
    }
}) as typeof nativeTest;

/**
 * Read the prepared cases during Playwright discovery.
 * Supplying an ID returns that case; omitting it returns the ID-keyed file.
 */
export function getTestData(sourceFile: string): TestDataMap;
export function getTestData(sourceFile: string, testCaseId: string): EffectiveTestCase;
export function getTestData(
    sourceFile: string,
    testCaseId?: string
): TestDataMap | EffectiveTestCase {
    activeSourceFile = sourceFile;
    const configuration = requireConfigurationContext();
    const preparedFile = resolvePreparedDataFile({
        projectRoot: process.cwd(),
        sourceFile,
        hierarchy: configuration.resolvedParameters.hierarchy,
        approach: configuration.resolvedParameters.approach.value,
        dataMode: configuration.resolvedParameters.dataMode.value
    });
    const cases = readPreparedTestCases(preparedFile);
    const testData = normalizeTestCases(cases);
    casesBySourceFile.set(sourceFile, testData);

    if (testCaseId === undefined) return testData;

    const selectedCase = testData[testCaseId];
    if (selectedCase === undefined) {
        throw new FrameworkError({
            category: "validation",
            code: "DATA_TEST_CASE_NOT_FOUND",
            message: "The requested testCaseId was not found in the prepared channel data.",
            details: {
                testCaseId,
                channel: preparedFile.channel,
                dataMode: preparedFile.dataMode
            }
        });
    }
    return selectedCase;
}

function normalizeTestCases(cases: readonly GeneratedTestCase[]): TestDataMap {
    const configuration = requireConfigurationContext();
    return Object.freeze(
        Object.fromEntries(
            cases.map((testCase) => {
                const browser = resolveTestBrowser({
                    explicit: configuration.requestedParameters.explicit.browser,
                    environment: configuration.requestedParameters.environment.browser,
                    testCase: testCase.testInfo.browser,
                    configuration: browserConfig
                }).value;
                const executionFlag = testCase.testInfo.executionFlag ?? true;
                const executionCount = testCase.testInfo.executionCount ?? 1;
                if (!Number.isSafeInteger(executionCount) || executionCount < 1) {
                    throw new FrameworkError({
                        category: "validation",
                        code: "INVALID_DATA_CASE_EXECUTION_COUNT",
                        message: "A Data Layer executionCount must be a positive integer.",
                        details: { testCaseId: testCase.testCaseId, executionCount }
                    });
                }
                return [
                    testCase.testCaseId,
                    Object.freeze({
                        ...testCase,
                        testInfo: Object.freeze({
                            ...testCase.testInfo,
                            browser,
                            executionFlag,
                            executionCount
                        })
                    })
                ];
            })
        )
    );
}

export { expect };
