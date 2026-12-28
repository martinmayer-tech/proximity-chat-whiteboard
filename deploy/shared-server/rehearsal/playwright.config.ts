import { join } from "node:path";
import { fakeVoiceFile } from "../../../src/proximity-client/e2e/fake-voice.ts";
import { defineConfig } from "./playwright.ts";
import { authorityHash, settings } from "./settings.ts";

const { DOMAIN: domain } = settings;
const executablePath = process.env.PW_CHROMIUM_PATH;

export default defineConfig({
  testDir: ".",
  testMatch: "*.rehearsal.ts",
  outputDir: join(process.env.REHEARSAL_DIR!, "test-results"),
  timeout: 90_000,
  // One stack serves every test. A retry would hide a flaky relay from the operator who trusts this run.
  workers: 1,
  retries: 0,
  reporter: "list",
  use: {
    browserName: "chromium",
    launchOptions: {
      ...(executablePath ? { executablePath } : {}),
      args: [
        `--host-resolver-rules=MAP ${domain} 127.0.0.1, MAP *.${domain} 127.0.0.1`,
        // Trusts the certificate authority of this run alone, so a wrong certificate still fails.
        `--ignore-certificate-errors-spki-list=${authorityHash()}`,
        "--use-fake-device-for-media-stream",
        "--use-fake-ui-for-media-stream",
        `--use-file-for-fake-audio-capture=${fakeVoiceFile()}`,
      ],
    },
  },
});
