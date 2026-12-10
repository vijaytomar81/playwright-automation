import { test, expect } from "@playwright/test";

import {
    findDiscoveryDirectory,
    resolveDiscoveryDirectories,
    resolveExecutionDirectories
} from "@framework/execution/discovery/execution-registry";

import type { ResolvedHierarchyScope } from "@framework/execution/parameters/parameter.types";

import { resolveParameters } from "@framework/execution/parameters/parameter-resolver";

import { TEST_APPROACHES } from "@config/execution/execution.types";

test.describe("Single-approach directory resolution", () => {
    for (const approach of TEST_APPROACHES) {
        test(`Resolves only ${approach} for a specific hierarchy`, () => {
            const resolved = resolveParameters({
                inputs: {
                    explicit: {
                        business: "Allianz",
                        brand: "AZO",
                        product: "Motor",
                        channel: "DJ",
                        approach
                    },
                    environment: {}
                },
                requirements: {
                    hierarchyRequired: true,
                    environmentRequired: false
                }
            });

            const directories = resolveDiscoveryDirectories(
                resolved.hierarchy,
                resolved.approach.value
            );

            expect(directories).toEqual([
                {
                    hierarchy: {
                        business: "Allianz",
                        brand: "AZO",
                        product: "Motor",
                        channel: "DJ"
                    },
                    approach,
                    directory: `Allianz/AZO/Motor/DJ/${approach}`
                }
            ]);
        });

        test(`Resolves PCW channels using only ${approach}`, () => {
            const resolved = resolveParameters({
                inputs: {
                    explicit: {
                        business: "Allianz",
                        brand: "AZO",
                        product: "Motor",
                        channel: "PCW",
                        approach
                    },
                    environment: {}
                },
                requirements: {
                    hierarchyRequired: true,
                    environmentRequired: false
                }
            });

            const directories = resolveDiscoveryDirectories(
                resolved.hierarchy,
                resolved.approach.value
            );

            expect(directories).toHaveLength(4);

            expect(directories.map(({ hierarchy }) => hierarchy.channel).sort()).toEqual([
                "CNF",
                "CTM",
                "GoCo",
                "MSM"
            ]);

            for (const directory of directories) {
                expect(directory.approach).toBe(approach);
                expect(directory.directory).toBe(
                    `Allianz/AZO/Motor/${directory.hierarchy.channel}/${approach}`
                );
            }
        });

        test(`Preserves immutable ${approach} directory resolution`, () => {
            const resolved = resolveParameters({
                inputs: {
                    explicit: {
                        business: "Allianz",
                        brand: "AZO",
                        approach
                    },
                    environment: {}
                },
                requirements: {
                    hierarchyRequired: true,
                    environmentRequired: false
                }
            });

            const directories = resolveDiscoveryDirectories(
                resolved.hierarchy,
                resolved.approach.value
            );

            expect(directories).toHaveLength(10);
            expect(Object.isFrozen(directories)).toBe(true);

            for (const directory of directories) {
                expect(directory.approach).toBe(approach);
                expect(Object.isFrozen(directory)).toBe(true);
                expect(Object.isFrozen(directory.hierarchy)).toBe(true);
            }
        });
    }
});

test.describe("Hierarchy-derived directory validation", () => {
    const combination = Object.freeze({
        business: "Allianz",
        brand: "AZO",
        product: "Motor",
        channel: "DJ"
    });

    for (const segment of [
        "",
        "../Outside",
        "/Absolute",
        "C:/Absolute",
        "Invalid/Folder",
        "..",
        "CON",
        "Folder.",
        "Invalid Folder"
    ]) {
        test(`Rejects invalid hierarchy segment: ${JSON.stringify(segment)}`, () => {
            const scope: ResolvedHierarchyScope = {
                levels: ["business", "brand", "product", "channel"],
                parameters: {},
                combinations: [{ ...combination, channel: segment }]
            };

            expect(() => resolveExecutionDirectories(scope)).toThrow(
                expect.objectContaining({
                    code: "INVALID_HIERARCHY_DIRECTORY_SEGMENT"
                })
            );
        });
    }

    test("Rejects duplicate hierarchy directories", () => {
        const scope: ResolvedHierarchyScope = {
            levels: ["business", "brand", "product", "channel"],
            parameters: {},
            combinations: [combination, combination]
        };

        expect(() => resolveExecutionDirectories(scope)).toThrow(
            expect.objectContaining({
                code: "DUPLICATE_HIERARCHY_DIRECTORY"
            })
        );
    });

    test("Rejects case-insensitive hierarchy directory collisions", () => {
        const scope: ResolvedHierarchyScope = {
            levels: ["business", "brand", "product", "channel"],
            parameters: {},
            combinations: [combination, { ...combination, channel: "dj" }]
        };

        expect(() => resolveExecutionDirectories(scope)).toThrow(
            expect.objectContaining({
                code: "DUPLICATE_HIERARCHY_DIRECTORY"
            })
        );
    });

    test("Resolves all forty approach-specific directories", () => {
        const resolved = resolveParameters({
            inputs: {
                explicit: {},
                environment: {}
            },
            requirements: {
                hierarchyRequired: false,
                environmentRequired: false
            }
        });

        const directories = TEST_APPROACHES.flatMap((approach) =>
            resolveDiscoveryDirectories(resolved.hierarchy, approach)
        );

        expect(directories).toHaveLength(40);

        expect(new Set(directories.map(({ directory }) => directory.toLowerCase())).size).toBe(40);

        for (const entry of directories) {
            const { business, brand, product, channel } = entry.hierarchy;

            expect(entry.directory).toBe(
                [business, brand, product, channel, entry.approach].join("/")
            );
        }
    });
});

test.describe("Execution directory ownership", () => {
    const resolved = resolveParameters({
        inputs: {
            explicit: {},
            environment: {}
        },
        requirements: {
            hierarchyRequired: false,
            environmentRequired: false
        }
    });

    test("Resolves all twenty supported hierarchy combinations", () => {
        const directories = resolveExecutionDirectories(resolved.hierarchy);

        expect(directories).toHaveLength(20);

        expect(new Set(directories.map(({ directory }) => directory)).size).toBe(20);
    });

    test("Resolves recursive spec directory ownership", () => {
        const directories = resolveDiscoveryDirectories(resolved.hierarchy, "specDriven");

        const directory = findDiscoveryDirectory(
            "Allianz/AZO/Motor/DJ/specDriven/quotes/create.spec.ts",
            directories
        );

        expect(directory).toEqual({
            hierarchy: {
                business: "Allianz",
                brand: "AZO",
                product: "Motor",
                channel: "DJ"
            },
            approach: "specDriven",
            directory: "Allianz/AZO/Motor/DJ/specDriven"
        });
    });

    test("Excludes files belonging to the other approach", () => {
        const directories = resolveDiscoveryDirectories(resolved.hierarchy, "specDriven");

        expect(
            findDiscoveryDirectory("Allianz/AZO/Motor/DJ/dataDriven/create.spec.ts", directories)
        ).toBeUndefined();
    });

    test("Rejects partial directory name matches", () => {
        const directories = resolveDiscoveryDirectories(resolved.hierarchy, "specDriven");

        expect(
            findDiscoveryDirectory(
                "Allianz/AZO/Motor/DJ/specDrivenOther/create.spec.ts",
                directories
            )
        ).toBeUndefined();
    });

    test("Excludes unsupported directory ownership", () => {
        const directories = resolveDiscoveryDirectories(resolved.hierarchy, "specDriven");

        expect(
            findDiscoveryDirectory("Unregistered/specDriven/create.spec.ts", directories)
        ).toBeUndefined();
    });
});
