import { defineConfig, devices } from "@playwright/test";

// PW_CHROMIUM_PATH points at a preinstalled Chromium where the bundled one is absent.
const executablePath = process.env.PW_CHROMIUM_PATH;

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "off",
    ...devices["Desktop Chrome"],
    // A fake microphone lets voice tests run headless with no permission prompt.
    launchOptions: {
      ...(executablePath ? { executablePath } : {}),
      args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
    },
  },
  webServer: [
    {
      command: "node --experimental-strip-types src/main.ts",
      cwd: "../sync-server",
      url: "http://127.0.0.1:1234/healthz",
      // The dev server and the production preview both open boards.
      env: { PORT: "1234", AUTH_DISABLED: "true", ALLOWED_ORIGINS: "http://127.0.0.1:5173,http://127.0.0.1:4173" },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "pnpm exec vite --port 5173 --strictPort",
      url: "http://127.0.0.1:5173",
      env: { VITE_SYNC_URL: "ws://127.0.0.1:1234" },
      reuseExistingServer: !process.env.CI,
    },
    {
      // The production build under its policy, with no test hooks (0000026).
      command: "pnpm exec vite build && pnpm exec vite preview --host 127.0.0.1 --port 4173 --strictPort",
      url: "http://127.0.0.1:4173",
      env: { VITE_SYNC_URL: "ws://127.0.0.1:1234" },
      timeout: 120_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
