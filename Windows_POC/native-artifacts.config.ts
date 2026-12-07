import { defineConfig } from "@playwright/test";
import baseConfig from "./playwright.config";
import path from "node:path";

const reportRoot = path.join(__dirname, "..", "projectReview", "windows-poc", "native-reporting");

export default defineConfig(baseConfig, {
    testMatch: "**/native-artifacts.spec.ts",

    outputDir: path.join(reportRoot, "test-results"),

    reporter: [
        ["list"],
        [
            "json",
            {
                outputFile: path.join(reportRoot, "json-report/results.json")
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
                outputFile: path.join(reportRoot, "junit-report/results.xml")
            }
        ]
    ],

    use: {
        screenshot: "on",
        trace: "on",
        video: "on"
    }
});
