import { devices, type Project } from "@playwright/test";

// PW_CHROMIUM_PATH points at a preinstalled Chromium where the bundled one is absent.
const executablePath = process.env.PW_CHROMIUM_PATH;

/** The 8-page voice load spec. It runs alone after the other Chromium specs (ADR-0071). */
const VOICE_LOAD = "**/test-req-001-browser-voice-load.spec.ts";

const chromiumUse = (args: string[]): Project["use"] => ({
  ...devices["Desktop Chrome"],
  launchOptions: {
    ...(executablePath ? { executablePath } : {}),
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", ...args],
  },
});

/** Chromium with a fake microphone, so voice tests run headless with no permission prompt. */
export function chromiumProject(args: string[] = []): Project {
  return { name: "chromium", testIgnore: VOICE_LOAD, use: chromiumUse(args) };
}

/**
 * The voice load spec in its own Chromium project. It starts once the `chromium` project ends,
 * so its 8 software-drawn pages never share the runner with other specs (ADR-0071).
 */
export function voiceLoadProject(args: string[] = []): Project {
  return { name: "chromium-voice-load", testMatch: VOICE_LOAD, dependencies: ["chromium"], use: chromiumUse(args) };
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
          firefoxUserPrefs: {
            "media.navigator.streams.fake": true,
            "media.navigator.permission.disabled": true,
            "permissions.default.microphone": 1,
            // LiveKit runs on the same machine, and Firefox drops loopback paths by default.
            "media.peerconnection.ice.loopback": true,
            "media.peerconnection.ice.obfuscate_host_addresses": false,
          },
        },
      },
    },
    { name: "webkit", testMatch, use: { ...devices["Desktop Safari"], browserName: "webkit", permissions: ["microphone"] } },
  ];
}
