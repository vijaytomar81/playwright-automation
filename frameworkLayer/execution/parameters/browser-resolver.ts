import type { BrowserConfiguration, BrowserName } from "@config/execution/execution.types";

import { FrameworkError } from "../errors/framework-error";

import { findCanonicalValue, resolveParameterInput } from "./parameter-utils";

import type { ResolvedParameter } from "./parameter.types";

/**
 * Browser resolution input contract.
 */
export interface BrowserResolutionOptions {
    readonly explicit?: string;
    readonly environment?: string;
    readonly configuration: BrowserConfiguration;
}

/**
 * Resolve the execution-level browser selection.
 *
 * Precedence:
 * Explicit input -> Environment variable -> Configured default.
 *
 * Invalid selections must not silently fall back to another
 * browser.
 */
export function resolveBrowser(options: BrowserResolutionOptions): ResolvedParameter<BrowserName> {
    const { configuration } = options;

    const supportedBrowsers = Object.keys(configuration.browsers) as BrowserName[];

    if (!supportedBrowsers.includes(configuration.defaultBrowser)) {
        throw new FrameworkError({
            category: "configuration",
            code: "INVALID_DEFAULT_BROWSER",
            message: "The configured default browser is not supported.",
            details: {
                defaultBrowser: configuration.defaultBrowser,
                supportedBrowsers: supportedBrowsers.join(", ")
            }
        });
    }

    const input = resolveParameterInput(
        options.explicit,
        options.environment,
        configuration.defaultBrowser
    );

    const canonical =
        input === undefined ? undefined : findCanonicalValue(input.value, supportedBrowsers);

    if (input === undefined || canonical === undefined) {
        throw new FrameworkError({
            category: "validation",
            code: "INVALID_BROWSER",
            message:
                "Invalid browser selection. " +
                `Supported browsers: ${supportedBrowsers.join(", ")}.`,
            details: {
                source: input?.source ?? "default",
                supportedBrowsers: supportedBrowsers.join(", ")
            }
        });
    }

    return Object.freeze({
        value: canonical,
        source: input.source
    });
}
