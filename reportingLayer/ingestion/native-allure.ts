import { execFile } from "node:child_process";
import { cp, lstat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import { FrameworkError } from "@framework/execution/errors/framework-error";

const execFileAsync = promisify(execFile);

export async function preserveAllureResults(source: string, destination: string): Promise<void> {
    const entry = await lstat(source);
    if (entry.isSymbolicLink() || !entry.isDirectory()) {
        throw new FrameworkError({
            category: "reporting",
            code: "INVALID_ALLURE_RESULTS",
            message: "The native Allure results directory is invalid."
        });
    }
    await cp(source, destination, { recursive: true, force: false, errorOnExist: true });
}

async function allureCommand(): Promise<string | undefined> {
    if (process.platform !== "win32") return "allure";
    try {
        const { stdout } = await execFileAsync("where.exe", ["allure"], { windowsHide: true });
        return stdout
            .split(/\r?\n/)
            .find((line) => /\.(exe|cmd|bat)$/i.test(line))
            ?.trim();
    } catch (cause) {
        if (
            cause instanceof Error &&
            "code" in cause &&
            (cause.code === 1 || cause.code === "ENOENT")
        )
            return undefined;
        throw cause;
    }
}

/** Generate HTML with the installed CLI when available. No package is downloaded. */
export async function generateAllureHtml(results: string, destination: string): Promise<boolean> {
    const command = await allureCommand();
    if (!command) return false;
    const args = ["generate", results, "--output", destination];
    try {
        if (process.platform === "win32" && /\.(cmd|bat)$/i.test(command)) {
            // cmd expands metacharacters even inside quoted arguments.
            if ([command, ...args].some((value) => /[%!&|<>^"\r\n]/.test(value))) {
                throw new Error("Unsupported command path characters");
            }
            const line = [command, ...args].map((value) => `"${value}"`).join(" ");
            await execFileAsync(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", `"${line}"`], {
                windowsHide: true,
                windowsVerbatimArguments: true,
                timeout: 120_000
            });
        } else {
            await execFileAsync(command, args, { windowsHide: true, timeout: 120_000 });
        }
        return true;
    } catch (cause) {
        if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") return false;
        throw new FrameworkError({
            category: "reporting",
            code: "ALLURE_HTML_GENERATION_FAILED",
            message: `The installed Allure CLI could not generate ${path.basename(destination)}.`,
            cause
        });
    }
}
