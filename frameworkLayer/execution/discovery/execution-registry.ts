import type { TestApproach } from "@config/execution/execution.types";

import { FrameworkError } from "../errors/framework-error";

import type { HierarchyCombination, ResolvedHierarchyScope } from "../parameters/parameter.types";

/**
 * Validate a canonical hierarchy directory segment
 * for cross-platform compatibility.
 */
function validateDirectorySegment(segment: string): void {
    const valid =
        /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(segment) &&
        !segment.endsWith(".") &&
        !/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(segment);

    if (!valid) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_HIERARCHY_DIRECTORY_SEGMENT",
            message: "Hierarchy contains an invalid directory segment.",
            details: { segment }
        });
    }
}

/**
 * Execution directory and its canonical hierarchy ownership.
 */
export interface RegisteredExecutionDirectory {
    readonly hierarchy: HierarchyCombination;
    readonly directory: string;
}

/**
 * Derive execution directories from resolved hierarchy combinations.
 *
 * Paths remain relative to automationLayer and use forward
 * slashes for native Playwright discovery patterns.
 */
export function resolveExecutionDirectories(
    scope: ResolvedHierarchyScope
): readonly RegisteredExecutionDirectory[] {
    const directoryKeys = new Set<string>();

    return Object.freeze(
        scope.combinations.map((combination) => {
            const segments = [
                combination.business,
                combination.brand,
                combination.product,
                combination.channel
            ];

            segments.forEach(validateDirectorySegment);

            const directory = segments.join("/");
            const directoryKey = directory.toLowerCase();

            if (directoryKeys.has(directoryKey)) {
                throw new FrameworkError({
                    category: "configuration",
                    code: "DUPLICATE_HIERARCHY_DIRECTORY",
                    message: "Hierarchy combinations resolve to duplicate directories.",
                    details: { directory }
                });
            }

            directoryKeys.add(directoryKey);

            return Object.freeze({
                hierarchy: Object.freeze({ ...combination }),
                directory
            });
        })
    );
}

/**
 * Approach-specific directory with canonical hierarchy ownership.
 */
export interface DiscoveryDirectory extends RegisteredExecutionDirectory {
    readonly approach: TestApproach;
}

/**
 * Resolve directories for the selected execution approach.
 */
export function resolveDiscoveryDirectories(
    scope: ResolvedHierarchyScope,
    approach: TestApproach
): readonly DiscoveryDirectory[] {
    return Object.freeze(
        resolveExecutionDirectories(scope).map((entry) =>
            Object.freeze({
                hierarchy: entry.hierarchy,
                approach,
                directory: `${entry.directory}/${approach}`
            })
        )
    );
}

/**
 * Identify hierarchy ownership of a discovered native test.
 */
export function findDiscoveryDirectory(
    relativeFile: string,
    directories: readonly DiscoveryDirectory[]
): DiscoveryDirectory | undefined {
    return directories.find((directory) => relativeFile.startsWith(`${directory.directory}/`));
}
