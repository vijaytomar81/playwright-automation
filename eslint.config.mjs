import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import playwright from "eslint-plugin-playwright";
import prettier from "eslint-config-prettier";

export default defineConfig([
    {
        ignores: [
            "node_modules/**",
            "dist/**",
            "build/**",
            "coverage/**",
            "test-results/**",
            "playwright-run-staging/**",
            "playwright-report/**",
            "blob-report/**",
            "allure-results/**",
            "allure-report/**",
            "evidence-reports/**",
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
        ...playwright.configs["flat/recommended"],
        files: [
            "frameworkTests/**/*.spec.ts",
            "frameworkTests/**/*.test.ts",
            "automationLayer/**/*.spec.ts",
            "automationLayer/**/*.test.ts"
        ]
    },
    prettier
]);
