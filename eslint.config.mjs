import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import playwright from "eslint-plugin-playwright";
import prettier from "eslint-config-prettier";
import requireBusinessTestSignature from "./eslint-rules/require-business-test-signature.mjs";
import requireReportingAttachmentHelper from "./eslint-rules/require-reporting-attachment-helper.mjs";

export default defineConfig([
    {
        ignores: [
            "node_modules/**",
            "dist/**",
            "build/**",
            "coverage/**",
            "test-results/**",
            "playwright-report/**",
            "blob-report/**",
            "allure-results/**",
            "allure-report/**",
            "custom-test-reports/**",
            "common-job/**",
            "reports/**"
        ]
    },
    {
        files: ["**/*.ts"],
        extends: [js.configs.recommended, ...tseslint.configs.recommended],
        rules: {
            "@typescript-eslint/no-explicit-any": "error",
            "@typescript-eslint/no-unused-vars": [
                "error",
                {
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_"
                }
            ]
        }
    },
    {
        files: ["**/*.ts"],
        plugins: {
            "reporting-attachment": {
                rules: { "require-helper": requireReportingAttachmentHelper }
            }
        },
        rules: {
            "reporting-attachment/require-helper": "error"
        }
    },
    {
        ...playwright.configs["flat/recommended"],
        files: [
            "frameworkTests/**/*.spec.ts",
            "frameworkTests/**/*.test.ts",
            "automationLayer/**/*.spec.ts",
            "automationLayer/**/*.test.ts"
        ]
    },
    {
        files: ["automationLayer/tests/**/*.spec.ts"],
        plugins: {
            "business-test": { rules: { "require-signature": requireBusinessTestSignature } }
        },
        rules: {
            "business-test/require-signature": "error"
        }
    },
    prettier
]);
