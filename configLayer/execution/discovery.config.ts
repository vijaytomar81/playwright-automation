import type { DiscoveryConfiguration } from "./execution.types";

/** Native Playwright discovery roots and conventions for this consumer. */
export const discoveryConfig: DiscoveryConfiguration = Object.freeze({
    automationRoots: Object.freeze(["automationLayer/tests"]),
    frameworkRoots: Object.freeze(["frameworkTests"]),
    approachDirectories: Object.freeze({ specDriven: "specDriven", dataDriven: "dataDriven" }),
    matchingPatterns: Object.freeze(["**/*.spec.ts"])
});
