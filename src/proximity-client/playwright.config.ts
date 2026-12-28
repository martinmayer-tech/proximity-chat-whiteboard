import { defineConfig, devices, type Project } from "@playwright/test";

// PW_CHROMIUM_PATH points at a preinstalled Chromium where the bundled one is absent.
const executablePath = process.env.PW_CHROMIUM_PATH;

const chromium: Project = {
  name: "chromium",
  use: {
    ...devices["Desktop Chrome"],
    launchOptions: {
      ...(executablePath ? { executablePath } : {}),
      args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
    },
  },
};

/** The other engines run the core spec, and only with `PW_CROSS=1` (ADR-0066). Ear levels need Chromium's fake audio file. */
const CORE = "**/test-req-006-sample-page.spec.ts";
const others: Project[] = [
  {
    name: "firefox",
    testMatch: CORE,
    use: {
      ...devices["Desktop Firefox"],
      launchOptions: {
        firefoxUserPrefs: {
          "media.navigator.streams.fake": true,
          "media.navigator.permission.disabled": true,
          "permissions.default.microphone": 1,
          // Every part of the test runs on one machine, and Firefox drops loopback paths by default.
          "media.peerconnection.ice.loopback": true,
          "media.peerconnection.ice.obfuscate_host_addresses": false,
        },
      },
    },
  },
  { name: "webkit", testMatch: CORE, use: { ...devices["Desktop Safari"], permissions: ["microphone"] } },
];

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  // Each worker runs its own LiveKit, service, and browser. One at a time keeps the audio steady.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  projects: [chromium, ...(process.env.PW_CROSS === "1" ? others : [])],
});
