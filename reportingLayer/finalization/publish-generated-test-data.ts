import { constants } from "node:fs";
import { copyFile, lstat, mkdir, rename, rm } from "node:fs/promises";
import path from "node:path";

import { resolveProjectDestination } from "@framework/execution/artifacts/artifact-paths";
import { FrameworkError } from "@framework/execution/errors/framework-error";

/** Promote only fresh, valid generated files to their configured shared paths. */
export async function publishGeneratedTestData(options: {
    readonly report: unknown;
    readonly projectRoot: string;
    readonly stagingDirectory: string;
    readonly invocationId: string;
}): Promise<void> {
    if (typeof options.report !== "object" || options.report === null) return;
    const report = options.report as {
        readonly generatedFiles?: readonly Readonly<Record<string, unknown>>[];
        readonly preparedFiles?: readonly string[];
    };
    if (!Array.isArray(report.generatedFiles) || !Array.isArray(report.preparedFiles)) return;

    const prepared = new Set(report.preparedFiles);
    for (const file of report.generatedFiles) {
        if (
            typeof file.path !== "string" ||
            typeof file.sharedPath !== "string" ||
            !prepared.has(file.path)
        )
            continue;

        const source = path.resolve(options.projectRoot, file.path);
        const sourceRelative = path.relative(options.stagingDirectory, source);
        if (
            sourceRelative === ".." ||
            sourceRelative.startsWith(`..${path.sep}`) ||
            path.isAbsolute(sourceRelative)
        ) {
            throw new FrameworkError({
                category: "finalization",
                code: "UNSAFE_GENERATED_DATA_SOURCE",
                message: "A generated test data file is outside this invocation's staging root."
            });
        }
        const sourceStats = await lstat(source);
        if (sourceStats.isSymbolicLink() || !sourceStats.isFile()) {
            throw new FrameworkError({
                category: "finalization",
                code: "INVALID_GENERATED_DATA_SOURCE",
                message: "A generated test data source must be a regular file."
            });
        }

        const destination = resolveProjectDestination(
            options.projectRoot,
            file.sharedPath,
            "generatedTestDataDestination"
        );
        await mkdir(path.dirname(destination), { recursive: true });
        try {
            const destinationStats = await lstat(destination);
            if (destinationStats.isSymbolicLink() || !destinationStats.isFile()) {
                throw new FrameworkError({
                    category: "finalization",
                    code: "INVALID_GENERATED_DATA_DESTINATION",
                    message: "A generated test data destination must be a regular file."
                });
            }
        } catch (cause) {
            if (!(cause instanceof Error && "code" in cause && cause.code === "ENOENT"))
                throw cause;
        }

        const temporary = `${destination}.${options.invocationId}.tmp`;
        try {
            await copyFile(source, temporary, constants.COPYFILE_EXCL);
            await rename(temporary, destination);
        } catch (cause) {
            await rm(temporary, { force: true }).catch(() => undefined);
            throw cause;
        }
    }
}
