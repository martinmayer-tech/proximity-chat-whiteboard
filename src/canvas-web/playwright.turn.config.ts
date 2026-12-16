import { defineConfig, devices } from "@playwright/test";

// Relay suite (0000067 REQ-002). It needs a TURN server at TURN_URL that accepts TURN_USERNAME and TURN_PASSWORD.
// The page may use relay paths only, so a call connects through the relay or not at all (ADR-0065).
const executablePath = process.env.PW_CHROMIUM_PATH;
const turnUrl = process.env.TURN_URL ?? "turn:127.0.0.1:3478";
const username = process.env.TURN_USERNAME ?? "whiteboard";
const credential = process.env.TURN_PASSWORD;
if (!credential) throw new Error("TURN_PASSWORD must hold the TURN server password");

export default defineConfig({
  testDir: "./e2e-turn",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "playwright-report-turn" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:5175",
    trace: "off",
    ...devices["Desktop Chrome"],
    launchOptions: {
      ...(executablePath ? { executablePath } : {}),
      args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
    },
  },
  webServer: [
    {
      command: "node --experimental-strip-types src/main.ts",
      cwd: "../sync-server",
      url: "http://127.0.0.1:1236/healthz",
      env: { PORT: "1236", AUTH_DISABLED: "true", ALLOWED_ORIGINS: "http://127.0.0.1:5175" },
      reuseExistingServer: false,
    },
    {
      command: "pnpm exec vite --port 5175 --strictPort",
      url: "http://127.0.0.1:5175",
      env: {
        VITE_SYNC_URL: "ws://127.0.0.1:1236",
        VITE_ICE_SERVERS: JSON.stringify([{ urls: [`${turnUrl}?transport=udp`, `${turnUrl}?transport=tcp`], username, credential }]),
        VITE_ICE_POLICY: "relay",
      },
      reuseExistingServer: false,
    },
  ],
});
