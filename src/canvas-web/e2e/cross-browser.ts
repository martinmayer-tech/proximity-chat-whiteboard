import { devices, type Project } from "@playwright/test";

// PW_CHROMIUM_PATH points at a preinstalled Chromium where the bundled one is absent.
const executablePath = process.env.PW_CHROMIUM_PATH;

/** Chromium with a fake microphone, so voice tests run headless with no permission prompt. */
export function chromiumProject(): Project {
  return {
    name: "chromium",
    use: {
      ...devices["Desktop Chrome"],
      launchOptions: {
        ...(executablePath ? { executablePath } : {}),
        args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
      },
    },
  };
}

/**
 * Firefox and WebKit projects for the given specs, added only when `PW_CROSS=1` (ADR-0066).
 * Firefox takes a fake microphone through its preferences. WebKit grants the microphone through the context.
 */
export function crossProjects(testMatch: string[]): Project[] {
  if (process.env.PW_CROSS !== "1") return [];
  return [
    {
      name: "firefox",
      testMatch,
      use: {
        ...devices["Desktop Firefox"],
        browserName: "firefox",
        launchOptions: {
          firefoxUserPrefs: { "media.navigator.streams.fake": true, "media.navigator.permission.disabled": true, "permissions.default.microphone": 1 },
        },
      },
    },
    { name: "webkit", testMatch, use: { ...devices["Desktop Safari"], browserName: "webkit", permissions: ["microphone"] } },
  ];
}
