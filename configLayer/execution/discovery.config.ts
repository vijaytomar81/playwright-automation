import type { DiscoveryConfiguration } from "./execution.types";
import { dataWorkbookDiscoveryConfig } from "@data/config/data-workbook-discovery.config";

/** Native Playwright discovery roots and conventions for this consumer. */
export const discoveryConfig: DiscoveryConfiguration = Object.freeze({
    automationRoots: Object.freeze(["automationLayer"]),
    frameworkRoots: Object.freeze(["frameworkTests"]),
    approachDirectories: Object.freeze({ specDriven: "specDriven", dataDriven: "dataDriven" }),
    matchingPatterns: Object.freeze(["**/*.spec.ts"]),
    dataInputRoots: Object.freeze(["testData/templates"]),
    dataOutputRoots: Object.freeze(["testData/generated"]),
    dataWorkbookDiscovery: dataWorkbookDiscoveryConfig
});
