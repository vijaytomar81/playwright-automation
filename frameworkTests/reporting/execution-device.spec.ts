import { expect, test } from "@playwright/test";

import { executionDevice } from "@framework/execution/fixtures/execution-device";

test("formats the execution host and configured remote device", () => {
    expect(executionDevice({}, {}, "darwin", "24.0.0")).toBe("macOS (24.0.0)");
    expect(
        executionDevice(
            {
                capabilities: {
                    "bstack:options": { deviceName: "iPhone 15", os: "iOS", osVersion: "17" }
                }
            },
            {},
            "win32",
            "10.0.26200"
        )
    ).toBe("Windows (10.0.26200) - (iPhone 15 - iOS 17)");
    expect(
        executionDevice(
            {},
            { BROWSERSTACK_DEVICE_NAME: "Pixel 8", BROWSERSTACK_OS: "Android" },
            "linux",
            "6.8"
        )
    ).toBe("Linux (6.8) - (Pixel 8 - Android)");
});
