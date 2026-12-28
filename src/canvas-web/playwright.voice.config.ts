import { defineConfig } from "@playwright/test";
import { chromiumProject, crossProjects, voiceLoadProject } from "./e2e/cross-browser.ts";
import { fakeVoiceFile } from "./e2e-voice/fake-voice.ts";

// Voice suite (0000121 REQ-002). It needs LIVEKIT_BIN. Each worker runs its own servers and page (e2e-voice/stack.ts).
// The default fake microphone beeps in short bursts, which give noisy levels, so Chromium plays a voice-like file.
const microphone = [`--use-file-for-fake-audio-capture=${fakeVoiceFile()}`];

export default defineConfig({
  testDir: "./e2e-voice",
  timeout: 60_000,
  // One set of servers and one browser at a time keep the audio steady.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "playwright-report-voice" }]] : "list",
  use: { trace: "off" },
  // Ear levels by side need Chromium's fake audio file, so the other engines run the core spec.
  projects: [chromiumProject(microphone), voiceLoadProject(microphone), ...crossProjects(["**/test-req-003-voice-core.spec.ts"])],
});
