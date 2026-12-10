import { test, expect } from "@playwright/test";

import {
    TEST_METADATA_ANNOTATION,
    RESOLVED_BROWSER_ANNOTATION,
    validateTestMetadata,
    resolveTestMetadata,
    createLogicalTestKey,
    createTestMetadataAnnotation,
    readTestMetadata,
    createResolvedBrowserAnnotation,
    readResolvedBrowserAnnotation
} from "@framework/execution/discovery/test-metadata";

import type { DiscoveryDirectory } from "@framework/execution/discovery/execution-registry";

const directory: DiscoveryDirectory = {
    hierarchy: {
        business: "Allianz",
        brand: "AZO",
        product: "Motor",
        channel: "DJ"
    },
    approach: "specDriven",
    directory: "Allianz/AZO/Motor/DJ/specDriven"
};

const emptyInputs = {
    explicit: {},
    environment: {}
};

test.describe("Business test metadata validation", () => {
    test("Permits missing TestCaseId for spec-driven tests", () => {
        expect(validateTestMetadata({}, "specDriven")).toEqual({});
    });

    test("Normalizes an explicitly supplied TestCaseId", () => {
        expect(validateTestMetadata({ testCaseId: " TC001 " })).toEqual({ testCaseId: "TC001" });
    });

    for (const testCaseId of ["", " ", "\t"]) {
        test(`Rejects empty TestCaseId: ${JSON.stringify(testCaseId)}`, () => {
            expect(() => validateTestMetadata({ testCaseId })).toThrow(
                expect.objectContaining({
                    code: "INVALID_TEST_CASE_ID"
                })
            );
        });
    }

    test("Requires TestCaseId for data-driven tests", () => {
        expect(() => validateTestMetadata({}, "dataDriven")).toThrow(
            expect.objectContaining({
                code: "MISSING_TEST_CASE_ID"
            })
        );
    });

    test("Accepts explicit data-driven TestCaseId", () => {
        expect(validateTestMetadata({ testCaseId: "TC001" }, "dataDriven")).toEqual({
            testCaseId: "TC001"
        });
    });

    test("Returns immutable metadata", () => {
        expect(Object.isFrozen(validateTestMetadata({ testCaseId: "TC001" }))).toBe(true);
    });
});

test.describe("Native business metadata annotations", () => {
    test("Preserves metadata through native annotation round trip", () => {
        const annotation = createTestMetadataAnnotation({
            testCaseId: "TC001",
            browser: "firefox"
        });

        expect(readTestMetadata([annotation])).toEqual({
            testCaseId: "TC001",
            browser: "firefox"
        });

        expect(Object.isFrozen(annotation)).toBe(true);
    });

    test("Permits missing business metadata annotations", () => {
        expect(readTestMetadata([])).toEqual({});
    });

    test("Ignores unrelated native annotations", () => {
        expect(readTestMetadata([{ type: "skip", description: "Not applicable" }])).toEqual({});
    });

    test("Rejects duplicate business metadata annotations", () => {
        const annotation = createTestMetadataAnnotation({
            testCaseId: "TC001"
        });

        expect(() => readTestMetadata([annotation, annotation])).toThrow(
            expect.objectContaining({
                code: "DUPLICATE_TEST_METADATA"
            })
        );
    });

    test("Rejects missing annotation descriptions", () => {
        expect(() => readTestMetadata([{ type: TEST_METADATA_ANNOTATION }])).toThrow(
            expect.objectContaining({
                code: "INVALID_TEST_METADATA"
            })
        );
    });

    for (const description of [
        "{",
        "null",
        "[]",
        "123",
        '{"testCaseId":123}',
        '{"browser":false}',
        '{"business":"Allianz"}'
    ]) {
        test(`Rejects invalid metadata: ${description}`, () => {
            expect(() =>
                readTestMetadata([
                    {
                        type: TEST_METADATA_ANNOTATION,
                        description
                    }
                ])
            ).toThrow(
                expect.objectContaining({
                    code: "INVALID_TEST_METADATA"
                })
            );
        });
    }
});

test.describe("Resolved business metadata and identity", () => {
    test("Resolves hierarchy from registered directory ownership", () => {
        const resolved = resolveTestMetadata(
            { testCaseId: "TC001" },
            directory,
            "native-001",
            emptyInputs
        );

        expect(resolved.identity).toEqual({
            ...directory.hierarchy,
            testCaseId: "TC001",
            nativeTestId: "native-001"
        });

        expect(resolved.approach).toBe("specDriven");
        expect(Object.isFrozen(resolved)).toBe(true);
        expect(Object.isFrozen(resolved.identity)).toBe(true);
    });

    test("Preserves native identity without generating TestCaseId", () => {
        const resolved = resolveTestMetadata({}, directory, "native-001", emptyInputs);

        expect(resolved.identity.testCaseId).toBeUndefined();

        expect(createLogicalTestKey(resolved.identity)).toBe(
            JSON.stringify(["native", "native-001"])
        );
    });

    test("Uses the complete business identity when TestCaseId exists", () => {
        const resolved = resolveTestMetadata(
            { testCaseId: "TC001" },
            directory,
            "native-001",
            emptyInputs
        );

        expect(createLogicalTestKey(resolved.identity)).toBe(
            JSON.stringify([
                "hierarchy",
                [
                    ["business", "Allianz"],
                    ["brand", "AZO"],
                    ["product", "Motor"],
                    ["channel", "DJ"]
                ],
                "TC001"
            ])
        );
    });

    test("Preserves logical identity across native repetitions", () => {
        const first = resolveTestMetadata(
            { testCaseId: "TC001" },
            directory,
            "native-001",
            emptyInputs
        );

        const second = resolveTestMetadata(
            { testCaseId: "TC001" },
            directory,
            "native-002",
            emptyInputs
        );

        expect(createLogicalTestKey(first.identity)).toBe(createLogicalTestKey(second.identity));
    });

    test("Distinguishes identical TestCaseId across channels", () => {
        const identity = {
            ...directory.hierarchy,
            testCaseId: "TC001",
            nativeTestId: "native-001"
        };

        expect(createLogicalTestKey(identity)).not.toBe(
            createLogicalTestKey({
                ...identity,
                channel: "CTM"
            })
        );
    });
});

test.describe("Metadata browser resolution", () => {
    test("Prioritizes test-case browser under configured precedence", () => {
        const resolved = resolveTestMetadata({ browser: "firefox" }, directory, "native-001", {
            explicit: { browser: "webkit" },
            environment: { browser: "chromium" }
        });

        expect(resolved.browserName).toBe("firefox");
    });

    test("Uses execution browser when test-case browser is omitted", () => {
        const resolved = resolveTestMetadata({}, directory, "native-001", {
            explicit: { browser: " WEBKIT " },
            environment: { browser: "firefox" }
        });

        expect(resolved.browserName).toBe("webkit");
    });

    test("Uses environment browser when explicit browser is omitted", () => {
        const resolved = resolveTestMetadata({}, directory, "native-001", {
            explicit: {},
            environment: { browser: "firefox" }
        });

        expect(resolved.browserName).toBe("firefox");
    });

    test("Uses configured default browser when no browser is supplied", () => {
        const resolved = resolveTestMetadata({}, directory, "native-001", emptyInputs);

        expect(resolved.browserName).toBe("chromium");
    });

    test("Permits discovery fallback for invalid execution browser", () => {
        const resolved = resolveTestMetadata({}, directory, "native-001", {
            explicit: { browser: "unsupported" },
            environment: {}
        });

        expect(resolved.browserName).toBe("chromium");
    });
});

test.describe("Native resolved browser annotations", () => {
    for (const browser of ["chromium", "firefox", "webkit"] as const) {
        test(`Preserves resolved ${browser} annotation`, () => {
            const annotation = createResolvedBrowserAnnotation(browser);

            expect(readResolvedBrowserAnnotation([annotation])).toBe(browser);
        });
    }

    test("Permits missing resolved browser annotation", () => {
        expect(readResolvedBrowserAnnotation([])).toBeUndefined();
    });

    test("Rejects duplicate resolved browser annotations", () => {
        const annotation = createResolvedBrowserAnnotation("chromium");

        expect(() => readResolvedBrowserAnnotation([annotation, annotation])).toThrow(
            expect.objectContaining({
                code: "DUPLICATE_RESOLVED_BROWSER"
            })
        );
    });

    test("Rejects unsupported resolved browser annotations", () => {
        expect(() =>
            readResolvedBrowserAnnotation([
                {
                    type: RESOLVED_BROWSER_ANNOTATION,
                    description: "unsupported"
                }
            ])
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_RESOLVED_BROWSER"
            })
        );
    });
});
