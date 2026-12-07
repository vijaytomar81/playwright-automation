import { defineConfig } from "@playwright/test";
import baseConfig from "./native-artifacts.config";
import path from "node:path";

const reportRoot = path.join(
    __dirname,
    "..",
    "projectReview",
    "windows-poc",
    "native-reporting-failure-only"
);

export default defineConfig(baseConfig, {
    outputDir: path.join(reportRoot, "test-results"),

    reporter: [
        ["list"],
        [
            "json",
            {
                outputFile: path.join(
                    reportRoot,
                    "json-report",
                    "results.json"
                )
            }
        ],
        [
            "html",
            {
                outputFolder: path.join(reportRoot, "html-report"),
                open: "never"
            }
        ],
        [
            "junit",
            {
                outputFile: path.join(
                    reportRoot,
                    "junit-report",
                    "results.xml"
                )
            }
        ]
    ],

    use: {
        screenshot: "only-on-failure",
        trace: "retain-on-failure",
        video: "retain-on-failure"
    }
});
