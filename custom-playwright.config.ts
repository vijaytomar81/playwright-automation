import { defineConfig } from "@playwright/test";

import { createPlaywrightConfig } from "@framework/execution/lifecycle/create-playwright-config";

/**
 * Ad hoc native Playwright entry point for project-local tests in any folder.
 * The standard consumer and framework configs retain their restricted discovery.
 */
process.env.CUSTOM_PLAYWRIGHT_ANY_LOCATION = "true";

const frameworkConfig = createPlaywrightConfig(__dirname, "framework");
const proxyServer = process.env.HTTPS_PROXY ?? process.env.HTTP_PROXY;

export default defineConfig({
    ...frameworkConfig,
    testMatch: ["**/*.spec.ts"],
    use: {
        ...frameworkConfig.use,
        trace: "off",
        ...(proxyServer ? { proxy: { server: proxyServer } } : {})
    }
});
