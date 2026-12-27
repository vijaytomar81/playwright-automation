const SENSITIVE_FIELD_PATTERN =
    /(?:api[_-]?key|subscription[_-]?key|password|secret|token|authorization|cookie)/i;
const SENSITIVE_QUERY_PARAMETER_PATTERN =
    /([?&](?:x-)?(?:api[_-]?key|subscription[_-]?key|password|secret|token)=)[^&\s]*/gi;

function configuredSecrets(environment: NodeJS.ProcessEnv): readonly string[] {
    return Object.entries(environment)
        .filter(([name, value]) => SENSITIVE_FIELD_PATTERN.test(name) && Boolean(value?.trim()))
        .flatMap(([, value]) => {
            const secret = value?.trim();
            return secret ? [secret, encodeURIComponent(secret)] : [];
        })
        .sort((left, right) => right.length - left.length);
}

/** Redact known secret values and sensitive query parameters from arbitrary text. */
export function redactSecretsInText(
    text: string,
    environment: NodeJS.ProcessEnv = process.env
): string {
    const redactedValues = configuredSecrets(environment).reduce(
        (result, secret) => result.replaceAll(secret, "[REDACTED]"),
        text
    );
    return redactedValues.replace(SENSITIVE_QUERY_PARAMETER_PATTERN, "$1[REDACTED]");
}

/** Redact secret-like properties recursively while preserving other response data. */
export function redactSecretsInValue(
    value: unknown,
    environment: NodeJS.ProcessEnv = process.env
): unknown {
    if (typeof value === "string") return redactSecretsInText(value, environment);
    if (Array.isArray(value)) {
        return value.map((item) => redactSecretsInValue(item, environment));
    }
    if (typeof value !== "object" || value === null) return value;

    return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
            key,
            SENSITIVE_FIELD_PATTERN.test(key)
                ? "[REDACTED]"
                : redactSecretsInValue(item, environment)
        ])
    );
}
