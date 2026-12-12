import { generateExcelTemplate } from "../generation/excel-template-generator";

function parseArguments(): Readonly<Record<string, string>> {
    const values: Record<string, string> = {};
    for (const argument of process.argv.slice(2)) {
        const separator = argument.indexOf("=");
        if (separator <= 0) {
            throw new Error("Use key=value arguments, for example: product=motor.");
        }
        const key = argument.slice(0, separator).toLowerCase();
        const value = argument.slice(separator + 1).trim();
        if (!["product", "channels", "casecolumns"].includes(key) || !value) {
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
        throw new Error("Usage: npm run data:template -- product=<Home|Motor>");
    }

    const caseColumnsText = argumentsByName.casecolumns;
    const caseColumns = caseColumnsText === undefined ? 3 : Number(caseColumnsText);
    const channelsText = argumentsByName.channels;

    const generatedPath = await generateExcelTemplate({
        product,
        caseColumns,
        ...(channelsText === undefined
            ? {}
            : { channels: channelsText.split(",").map((channel) => channel.trim()) })
    });

    process.stdout.write(`Generated template: ${generatedPath}\n`);
}

main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
});
