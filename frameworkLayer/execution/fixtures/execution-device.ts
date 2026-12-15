import { platform, release } from "node:os";

type MetadataValues = Record<string, unknown>;

function objectValue(value: unknown): MetadataValues {
    return value !== null && typeof value === "object" ? (value as MetadataValues) : {};
}

function textValue(value: unknown): string {
    return typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
}

/** Formats the execution host and any configured BrowserStack device information. */
export function executionDevice(
    projectUse: unknown,
    environment: NodeJS.ProcessEnv = process.env,
    hostPlatform = platform() as string,
    hostRelease = release()
): string {
    const systems: Record<string, string> = { win32: "Windows", linux: "Linux", darwin: "macOS" };
    const host = `${systems[hostPlatform] ?? hostPlatform} (${hostRelease})`;
    const capabilities = objectValue(objectValue(projectUse).capabilities);
    const options = objectValue(capabilities["bstack:options"]);
    const remoteDevice =
        textValue(options.deviceName) ||
        textValue(capabilities.deviceName) ||
        textValue(environment.BROWSERSTACK_DEVICE_NAME);
    const remoteOS =
        textValue(options.os) ||
        textValue(capabilities.os) ||
        textValue(environment.BROWSERSTACK_OS);
    const remoteVersion =
        textValue(options.osVersion) ||
        textValue(capabilities.osVersion) ||
        textValue(environment.BROWSERSTACK_OS_VERSION);
    const remote = [remoteDevice, [remoteOS, remoteVersion].filter(Boolean).join(" ")]
        .filter(Boolean)
        .join(" - ");
    return remote ? `${host} - (${remote})` : host;
}
