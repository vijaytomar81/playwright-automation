import { createPlaywrightConfig } from "@framework/execution/lifecycle/create-playwright-config";

/**
 * Native Playwright entry point for business operations.
 *
 * Discovery is restricted to the resolved business hierarchy
 * and selected test approach.
 */
export default createPlaywrightConfig(__dirname, "business");
