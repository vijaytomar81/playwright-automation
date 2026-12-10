import { createPlaywrightConfig } from "@framework/execution/lifecycle/create-playwright-config";

/**
 * Native Playwright entry point for consumer automation.
 *
 * Discovery is restricted to the resolved consumer hierarchy
 * and selected test approach.
 */
export default createPlaywrightConfig(__dirname, "automation");
