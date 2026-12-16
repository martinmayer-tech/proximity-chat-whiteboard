import { randomBytes } from "node:crypto";
import { defineConfig } from "@playwright/test";
import { chromiumProject, crossProjects } from "./e2e/cross-browser.ts";

// Sign-in suite (0000003 REQ-002). It needs Keycloak with realm `whiteboard` at KEYCLOAK_URL,
// and KEYCLOAK_ADMIN_PASSWORD so global setup can create a test user.
const keycloak = process.env.KEYCLOAK_URL ?? "http://localhost:8080";
const issuer = `${keycloak}/realms/whiteboard`;
// A random secret per run turns agent tokens on for the token panel test, with no secret in the repo (ADR-0063).
const agentTokenSecret = randomBytes(32).toString("hex");

export default defineConfig({
  testDir: "./e2e-auth",
  globalSetup: "./e2e-auth/global-setup.ts",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "playwright-report-auth" }]] : "list",
  use: {
    baseURL: "http://localhost:5174",
    trace: "off",
  },
  projects: [chromiumProject(), ...crossProjects(["**/test-req-002-browser-sign-in.spec.ts", "**/test-req-003-signed-in-voice.spec.ts"])],
  webServer: [
    {
      command: "node --experimental-strip-types src/main.ts",
      cwd: "../sync-server",
      url: "http://127.0.0.1:1235/healthz",
      env: { PORT: "1235", OIDC_ISSUER: issuer, ALLOWED_ORIGINS: "http://localhost:5174", AGENT_TOKEN_SECRET: agentTokenSecret },
      reuseExistingServer: false,
    },
    {
      command: "pnpm exec vite --host localhost --port 5174 --strictPort",
      url: "http://localhost:5174",
      env: {
        VITE_SYNC_URL: "ws://localhost:1235",
        VITE_OIDC_AUTHORITY: issuer,
        VITE_OIDC_CLIENT_ID: "canvas-web",
      },
      reuseExistingServer: false,
    },
  ],
});
