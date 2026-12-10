import type { TestApproach } from "@config/execution/execution.types";
import { FrameworkError } from "../errors/framework-error";
import type { HierarchyCombination, ResolvedHierarchyScope } from "../parameters/parameter.types";

/** Validate a canonical path segment on every supported platform. */
function validateDirectorySegment(segment: string): void {
    const valid =
        /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(segment) &&
        !segment.endsWith(".") &&
        !/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(segment);
    if (!valid)
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_HIERARCHY_DIRECTORY_SEGMENT",
            message: "Hierarchy contains an invalid directory segment."
        });
}

export interface RegisteredExecutionDirectory {
    readonly hierarchy: HierarchyCombination;
    readonly directory: string;
}

/** Resolve hierarchy directories in the authoritative configured level order. */
export function resolveExecutionDirectories(
    scope: ResolvedHierarchyScope,
    root = ""
): readonly RegisteredExecutionDirectory[] {
    const rootSegments = root.split(/[\\/]/).filter(Boolean);
    rootSegments.forEach(validateDirectorySegment);
    const directories = new Set<string>();
    return Object.freeze(
        scope.combinations.map((hierarchy) => {
            const segments = scope.levels
                .map((level) => hierarchy[level])
                .filter((value): value is string => value !== undefined);
            segments.forEach(validateDirectorySegment);
            const directory = [root, ...segments].filter(Boolean).join("/");
            const key = directory.toLowerCase();
            if (directories.has(key))
                throw new FrameworkError({
                    category: "configuration",
                    code: "DUPLICATE_HIERARCHY_DIRECTORY",
                    message: "Hierarchy combinations resolve to duplicate directories."
                });
            directories.add(key);
            return Object.freeze({ hierarchy: Object.freeze({ ...hierarchy }), directory });
        })
    );
}

export interface DiscoveryDirectory extends RegisteredExecutionDirectory {
    readonly approach: TestApproach;
}

/** Resolve canonical directories for only the selected approach. */
export function resolveDiscoveryDirectories(
    scope: ResolvedHierarchyScope,
    approach: TestApproach,
    root = "",
    approachDirectory: string = approach
): readonly DiscoveryDirectory[] {
    approachDirectory.split(/[\\/]/).filter(Boolean).forEach(validateDirectorySegment);
    return Object.freeze(
        resolveExecutionDirectories(scope, root).map(({ hierarchy, directory }) =>
            Object.freeze({
                hierarchy,
                approach,
                directory: [directory, approachDirectory].filter(Boolean).join("/")
            })
        )
    );
}

export function findDiscoveryDirectory(
    relativeFile: string,
    directories: readonly DiscoveryDirectory[]
): DiscoveryDirectory | undefined {
    return directories.find(({ directory }) => relativeFile.startsWith(`${directory}/`));
}
