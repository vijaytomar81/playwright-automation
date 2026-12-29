import path from "node:path";

import { test, expect } from "@playwright/test";

import type { TestCase } from "@playwright/test/reporter";

import {
    normalizeTestSourceFile,
    classifyTestSource,
    validateNativeTests
} from "@framework/execution/discovery/test-validation";

import {
    createTestMetadataAnnotation,
    createResolvedBrowserAnnotation
} from "@framework/execution/discovery/test-metadata";

import type { DiscoveryDirectory } from "@framework/execution/discovery/execution-registry";

import type { OperationScope } from "@config/execution/execution.types";

const projectRoot = path.resolve(".");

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

const businessFile = `automationLayer/tests/${directory.directory}/quote.spec.ts`;

const frameworkFile = "frameworkTests/execution/example.spec.ts";

type NativeTestFields = Pick<
    TestCase,
    "id" | "title" | "titlePath" | "location" | "annotations" | "expectedStatus" | "repeatEachIndex"
>;

function nativeTest(overrides: Partial<NativeTestFields> = {}): TestCase {
    const fields: NativeTestFields = {
        id: "native-001",
        title: "Create quote",
        titlePath: () => ["execution", "quote.spec.ts", "Create quote"],
        location: {
            file: path.join(projectRoot, businessFile),
            line: 10,
            column: 5
        },
        annotations: [
            createTestMetadataAnnotation({
                testCaseId: "TC001"
            }),
            createResolvedBrowserAnnotation("chromium")
        ],
        expectedStatus: "passed",
        repeatEachIndex: 0,
        ...overrides
    };

    return fields as TestCase;
}

function frameworkTest(overrides: Partial<NativeTestFields> = {}): TestCase {
    return nativeTest({
        location: {
            file: path.join(projectRoot, frameworkFile),
            line: 10,
            column: 5
        },
        annotations: [],
        ...overrides
    });
}

function validate(
    tests: readonly TestCase[],
    operationScope: OperationScope = "automation",
    directories: readonly DiscoveryDirectory[] = [directory]
): void {
    validateNativeTests({
        projectRoot,
        operationScope,
        tests,
        directories,
        inputs: {
            explicit: {},
            environment: {}
        }
    });
}

test.describe("Native test source classification", () => {
    test("Normalizes absolute paths to portable relative paths", () => {
        expect(normalizeTestSourceFile(projectRoot, path.join(projectRoot, businessFile))).toBe(
            businessFile
        );
    });

    test("Rejects relative project root", () => {
        expect(() =>
            normalizeTestSourceFile("relative-root", path.join(projectRoot, businessFile))
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_TEST_SOURCE_PATH"
            })
        );
    });

    test("Rejects relative test source", () => {
        expect(() => normalizeTestSourceFile(projectRoot, businessFile)).toThrow(
            expect.objectContaining({
                code: "INVALID_TEST_SOURCE_PATH"
            })
        );
    });

    test("Rejects source outside the project root", () => {
        expect(() =>
            normalizeTestSourceFile(projectRoot, path.resolve(projectRoot, "../outside.spec.ts"))
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_TEST_SOURCE_LOCATION"
            })
        );
    });

    test("Classifies business source files", () => {
        expect(classifyTestSource(businessFile)).toBe("automation");
    });

    test("Classifies framework source files", () => {
        expect(classifyTestSource(frameworkFile)).toBe("framework");
    });

    test("Rejects unsupported source layers", () => {
        expect(() => classifyTestSource("dataLayer/example.spec.ts")).toThrow(
            expect.objectContaining({
                code: "UNSUPPORTED_TEST_SOURCE"
            })
        );
    });
});

test.describe("Direct native test validation", () => {
    test("Permits an empty validation collection", () => {
        expect(() => validate([])).not.toThrow();
    });

    test("Accepts valid native business metadata", () => {
        expect(() => validate([nativeTest()])).not.toThrow();
    });

    test("Accepts framework tests without business metadata", () => {
        expect(() => validate([frameworkTest()], "framework", [])).not.toThrow();
    });

    test("Accepts explicitly registered framework browsers", () => {
        expect(() =>
            validate(
                [
                    frameworkTest({
                        annotations: [createResolvedBrowserAnnotation("webkit")]
                    })
                ],
                "framework",
                []
            )
        ).not.toThrow();
    });

    test("Rejects invalid framework browser annotations", () => {
        expect(() =>
            validate(
                [
                    frameworkTest({
                        annotations: [
                            {
                                type: "framework:resolved-browser",
                                description: "unsupported"
                            }
                        ]
                    })
                ],
                "framework",
                []
            )
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_RESOLVED_BROWSER"
            })
        );
    });

    test("Validates natively skipped business tests", () => {
        expect(() => validate([nativeTest({ expectedStatus: "skipped" })])).not.toThrow();
    });

    test("Validates native expected-failure tests", () => {
        expect(() => validate([nativeTest({ expectedStatus: "failed" })])).not.toThrow();
    });

    test("Rejects tests outside selected hierarchy directories", () => {
        expect(() =>
            validate([
                nativeTest({
                    location: {
                        file: path.join(
                            projectRoot,
                            "automationLayer/tests/Unregistered/specDriven/quote.spec.ts"
                        ),
                        line: 10,
                        column: 5
                    }
                })
            ])
        ).toThrow(
            expect.objectContaining({
                code: "UNEXPECTED_TEST_DIRECTORY"
            })
        );
    });

    test("Rejects tests belonging to the other approach", () => {
        expect(() =>
            validate([
                nativeTest({
                    location: {
                        file: path.join(
                            projectRoot,
                            businessFile.replace("specDriven", "dataDriven")
                        ),
                        line: 10,
                        column: 5
                    }
                })
            ])
        ).toThrow(
            expect.objectContaining({
                code: "UNEXPECTED_TEST_DIRECTORY"
            })
        );
    });

    test("Rejects framework tests in business execution", () => {
        expect(() => validate([frameworkTest()])).toThrow(
            expect.objectContaining({
                code: "UNEXPECTED_TEST_SCOPE"
            })
        );
    });

    test("Rejects business tests in framework execution", () => {
        expect(() => validate([nativeTest()], "framework", [])).toThrow(
            expect.objectContaining({
                code: "UNEXPECTED_TEST_SCOPE"
            })
        );
    });

    test("Rejects inconsistent business browser registration", () => {
        expect(() =>
            validate([
                nativeTest({
                    annotations: [
                        createTestMetadataAnnotation({
                            browser: "firefox"
                        }),
                        createResolvedBrowserAnnotation("chromium")
                    ]
                })
            ])
        ).toThrow(
            expect.objectContaining({
                code: "REGISTERED_BROWSER_MISMATCH"
            })
        );
    });

    test("Rejects missing business browser registration", () => {
        expect(() => validate([nativeTest({ annotations: [] })])).toThrow(
            expect.objectContaining({
                code: "REGISTERED_BROWSER_MISMATCH"
            })
        );
    });

    test("Rejects malformed business metadata", () => {
        expect(() =>
            validate([
                nativeTest({
                    annotations: [
                        {
                            type: "framework:test-metadata",
                            description: "{"
                        },
                        createResolvedBrowserAnnotation("chromium")
                    ]
                })
            ])
        ).toThrow(
            expect.objectContaining({
                code: "INVALID_TEST_METADATA"
            })
        );
    });

    test("Requires explicit TestCaseId for data-driven tests", () => {
        const dataDirectory: DiscoveryDirectory = {
            ...directory,
            approach: "dataDriven",
            directory: directory.directory.replace("specDriven", "dataDriven")
        };

        expect(() =>
            validate(
                [
                    nativeTest({
                        location: {
                            file: path.join(
                                projectRoot,
                                "automationLayer/tests",
                                dataDirectory.directory,
                                "quote.spec.ts"
                            ),
                            line: 10,
                            column: 5
                        },
                        annotations: [createResolvedBrowserAnnotation("chromium")]
                    })
                ],
                "automation",
                [dataDirectory]
            )
        ).toThrow(
            expect.objectContaining({
                code: "MISSING_TEST_CASE_ID"
            })
        );
    });

    test("Does not construct a replacement inventory", () => {
        expect(validate([nativeTest()])).toBeUndefined();
    });
});

test.describe("Native and logical identity validation", () => {
    test("Rejects duplicate native business identities", () => {
        expect(() => validate([nativeTest(), nativeTest()])).toThrow(
            expect.objectContaining({
                code: "DUPLICATE_NATIVE_TEST_ID"
            })
        );
    });

    test("Rejects duplicate native framework identities", () => {
        expect(() => validate([frameworkTest(), frameworkTest()], "framework", [])).toThrow(
            expect.objectContaining({
                code: "DUPLICATE_NATIVE_TEST_ID"
            })
        );
    });

    test("Rejects duplicate logical identities across declarations", () => {
        expect(() =>
            validate([
                nativeTest(),
                nativeTest({
                    id: "native-002",
                    location: {
                        file: path.join(projectRoot, businessFile),
                        line: 20,
                        column: 5
                    }
                })
            ])
        ).toThrow(
            expect.objectContaining({
                code: "DUPLICATE_LOGICAL_TEST_IDENTITY"
            })
        );
    });

    test("Permits native repetitions of the same declaration", () => {
        expect(() =>
            validate([
                nativeTest(),
                nativeTest({
                    id: "native-002",
                    repeatEachIndex: 1
                }),
                nativeTest({
                    id: "native-003",
                    repeatEachIndex: 2
                })
            ])
        ).not.toThrow();
    });

    test("Rejects duplicate repeat indices", () => {
        expect(() =>
            validate([
                nativeTest(),
                nativeTest({
                    id: "native-002",
                    repeatEachIndex: 0
                })
            ])
        ).toThrow(
            expect.objectContaining({
                code: "DUPLICATE_LOGICAL_TEST_IDENTITY"
            })
        );
    });

    test("Rejects different titles sharing the same business identity", () => {
        expect(() =>
            validate([
                nativeTest(),
                nativeTest({
                    id: "native-002",
                    repeatEachIndex: 1,
                    titlePath: () => ["execution", "quote.spec.ts", "Different quote"]
                })
            ])
        ).toThrow(
            expect.objectContaining({
                code: "DUPLICATE_LOGICAL_TEST_IDENTITY"
            })
        );
    });

    test("Permits distinct native identities without TestCaseId", () => {
        const annotations = [createResolvedBrowserAnnotation("chromium")];

        expect(() =>
            validate([
                nativeTest({ annotations }),
                nativeTest({
                    id: "native-002",
                    annotations
                })
            ])
        ).not.toThrow();
    });
});
