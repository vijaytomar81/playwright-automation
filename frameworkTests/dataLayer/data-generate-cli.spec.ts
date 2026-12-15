import { spawnSync } from "node:child_process";
import path from "node:path";

import { expect, test } from "@playwright/test";

const projectRoot = path.resolve(".");

test.describe("data generation CLI help", () => {
    for (const argument of ["help", "--help", "-h"]) {
        test(`prints usage for '${argument}' without generating data`, () => {
            const environment = { ...process.env };
            delete environment.NO_COLOR;
            delete environment.FORCE_COLOR;
            const result = spawnSync(
                process.execPath,
                [
                    "-r",
                    "ts-node/register",
                    "-r",
                    "tsconfig-paths/register",
                    "dataLayer/cli/generate-data-json.ts",
                    argument
                ],
                {
                    cwd: projectRoot,
                    env: environment,
                    encoding: "utf8",
                    timeout: 15000
                }
            );

            expect(result.error).toBeUndefined();
            expect(result.status).toBe(0);
            expect(result.stdout).toContain("Usage: npm run data:generate -- business=<Business>");
            expect(result.stdout).toContain("dataMode=<formBasedData|toolBasedData>");
            expect(result.stdout).not.toContain("Diagnostics report:");
            expect(result.stderr).toBe("");
        });
    }
});
