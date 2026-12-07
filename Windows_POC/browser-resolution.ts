export type BrowserName =
    "chromium" | "firefox" | "webkit";

const DEFAULT_BROWSER: BrowserName = "chromium";

function parseBrowser(
    input: string
): BrowserName | undefined {
    const value = input.trim().toLowerCase();

    if (
        value === "chromium" ||
        value === "firefox" ||
        value === "webkit"
    ) {
        return value;
    }

    return undefined;
}

export function validateExecutionBrowser(): BrowserName {
    const input = process.env.BROWSER;

    if (input === undefined) {
        return DEFAULT_BROWSER;
    }

    const browser = parseBrowser(input);

    if (browser === undefined) {
        throw new Error(
            `INVALID_EXECUTION_BROWSER: ${JSON.stringify(input)}. ` +
            "Expected chromium, firefox or webkit."
        );
    }

    return browser;
}

export function resolveBrowser(
    requestedBrowser?: BrowserName
): BrowserName {
    if (requestedBrowser !== undefined) {
        return requestedBrowser;
    }

    const input = process.env.BROWSER;

    if (input === undefined) {
        return DEFAULT_BROWSER;
    }

    return parseBrowser(input) ?? DEFAULT_BROWSER;
}
