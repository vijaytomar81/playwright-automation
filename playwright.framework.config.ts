import { createPlaywrightConfig } from "@framework/execution/lifecycle/create-playwright-config";

/**
 * Native Playwright entry point for independent
 * framework and foundation verification.
 *
 * Business test directories are excluded from discovery.
 */
export default createPlaywrightConfig(__dirname, "framework");
