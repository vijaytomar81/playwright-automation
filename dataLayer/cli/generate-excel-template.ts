import { generateExcelTemplate } from "../generation/excel-template-generator";
import type { DataMode } from "../types/dataLayer.types";
import { dataConfig, DATA_MODE_VALUES } from "@config/execution/data.config";
import { formatConsoleDiagnostic } from "@framework/execution/errors/console-diagnostics";

function parseArguments(): Readonly<Record<string, string>> {
    const values: Record<string, string> = {};
    for (const argument of process.argv.slice(2)) {
        const separator = argument.indexOf("=");
        if (separator <= 0) {
            throw new Error("Use key=value arguments, for example: product=motor.");
        }
        const key = argument.slice(0, separator).toLowerCase();
        const value = argument.slice(separator + 1).trim();
        if (!["product", "channels", "casecolumns", "datamode"].includes(key) || !value) {
            throw new Error(`Unsupported or empty template argument: ${argument}`);
        }
        if (values[key] !== undefined) throw new Error(`Duplicate template argument: ${key}`);
        values[key] = value;
    }
    return Object.freeze(values);
}

async function main(): Promise<void> {
    const argumentsByName = parseArguments();
    const product = argumentsByName.product;
    if (!product) {
        throw new Error(
            `Usage: npm run data:template -- product=<Home|Motor> [dataMode=${DATA_MODE_VALUES.join("|")}]`
        );
    }

    const dataMode = resolveDataMode(argumentsByName.datamode);

    const caseColumnsText = argumentsByName.casecolumns;
    const caseColumns = caseColumnsText === undefined ? 3 : Number(caseColumnsText);
    const channelsText = argumentsByName.channels;

    const generatedPath = await generateExcelTemplate({
        product,
        dataMode,
        caseColumns,
        ...(channelsText === undefined
            ? {}
            : { channels: channelsText.split(",").map((channel) => channel.trim()) })
    });

    process.stdout.write(
        `${formatConsoleDiagnostic(`Generated template: ${generatedPath}`, "success")}\n`
    );
}

function resolveDataMode(value: string | undefined): DataMode {
    if (!value) return dataConfig.defaultDataMode;
    const mode = DATA_MODE_VALUES.find(
        (candidate) => candidate.toLowerCase() === value.toLowerCase()
    );
    if (!mode) {
        throw new Error(`dataMode must be one of: ${DATA_MODE_VALUES.join(", ")}.`);
    }
    return mode;
}

main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(
        `${formatConsoleDiagnostic(message, "error", { stream: process.stderr })}\n`
    );
    process.exitCode = 1;
});
