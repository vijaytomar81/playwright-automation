export type ConsoleDiagnosticSeverity = "success" | "info" | "warning" | "error";

export interface ConsoleDiagnosticOptions {
    /** Override TTY and environment detection for deterministic formatting. */
    readonly enabled?: boolean;
    /** Select the destination stream whose TTY status controls color support. */
    readonly stream?: NodeJS.WriteStream;
}

/**
 * Terminal palette. Hex values are intentionally kept editable so VS Code
 * can display color decorators and open its color picker.
 */
export const CONSOLE_DIAGNOSTIC_COLORS: Readonly<Record<ConsoleDiagnosticSeverity, string>> =
    Object.freeze({
        success: "#22C55E",
        info: "#38BDF8",
        warning: "#EAB308",
        error: "#EF4444"
    });

const ANSI_RESET = "\u001b[0m";

/**
 * Apply the project's shared terminal color policy to a diagnostic line.
 * Persisted reports should store the unformatted source text.
 */
export function formatConsoleDiagnostic(
    text: string,
    severity: ConsoleDiagnosticSeverity,
    options: ConsoleDiagnosticOptions = {}
): string {
    const stream = options.stream ?? process.stdout;
    const enabled = options.enabled ?? supportsTerminalColor(stream);

    return enabled
        ? `${hexToAnsiForeground(CONSOLE_DIAGNOSTIC_COLORS[severity])}${text}${ANSI_RESET}`
        : text;
}

function hexToAnsiForeground(hex: string): string {
    const match = /^#([\da-f]{6})$/i.exec(hex);
    if (!match) {
        throw new TypeError(
            `Invalid console diagnostic color '${hex}'; expected a six-digit hex color.`
        );
    }

    const value = Number.parseInt(match[1], 16);
    const red = (value >> 16) & 0xff;
    const green = (value >> 8) & 0xff;
    const blue = value & 0xff;

    return `\u001b[38;2;${red};${green};${blue}m`;
}

function supportsTerminalColor(stream: NodeJS.WriteStream): boolean {
    return (
        stream.isTTY === true &&
        !Object.hasOwn(process.env, "NO_COLOR") &&
        process.env.FORCE_COLOR !== "0"
    );
}
