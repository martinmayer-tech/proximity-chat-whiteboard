import { defineConfig } from "@playwright/test";
import { chromiumProject, crossProjects, voiceLoadProject } from "./e2e/cross-browser.ts";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "off",
  },
  // The positional voice specs need Chromium's fake audio file, so other engines run the core voice and cursor specs.
  // The voice load spec runs alone once the other Chromium specs end (ADR-0071).
  projects: [chromiumProject(), voiceLoadProject(), ...crossProjects(["**/test-req-003-voice-mesh.spec.ts", "**/test-req-003-live-cursors.spec.ts"])],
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
