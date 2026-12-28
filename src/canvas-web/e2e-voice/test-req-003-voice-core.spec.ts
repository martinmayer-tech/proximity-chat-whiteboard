import type { Page } from "@playwright/test";
import { expect, heard, joinVoice, levels, open, peerId, people, stats, test, type Hooks } from "./people.ts";

const cursors = (page: Page) => page.evaluate(() => (window as unknown as Hooks).__board.remoteCursors());
const loudness = async (page: Page) => (await levels(page)).total;

// This spec runs in all three engines (ADR-0066).
test.describe("req-002-board-voice: voice between browsers", () => {
  test("AC-1: two people in voice receive each other's audio within 3 seconds", async ({ browser, board }) => {
    const ada = await open(browser, board, "Ada");
    const bo = await open(browser, board, "Bo");
    await joinVoice(ada);
    await bo.getByTestId("voice-join").click();
    const joined = Date.now();
    const [adaId, boId] = [await peerId(ada), await peerId(bo)];
    await expect.poll(() => heard(bo), { timeout: 3000, intervals: [100] }).toEqual([adaId]);
    await expect.poll(() => heard(ada), { timeout: 3000, intervals: [100] }).toEqual([boId]);
    expect(Date.now() - joined).toBeLessThan(3000);
  });

  test("mute stops the sound and shows as muted, and leave ends the audio", async ({ browser, board }) => {
    const ada = await open(browser, board, "Ada");
    const bo = await open(browser, board, "Bo");
    await joinVoice(ada);
    await joinVoice(bo);
    await expect.poll(() => heard(bo), { timeout: 10_000 }).toHaveLength(1);
    let loud = -Infinity;
    await expect.poll(async () => (loud = await loudness(bo)), { message: "Bo hears Ada", timeout: 10_000 }).toBeGreaterThan(-60);

    await ada.getByTestId("voice-mute").click();
    await expect(ada.getByTestId("voice-mute")).toHaveText("Unmute");
    // The click moved the pointer onto the voice bar. Back on the canvas, the cursor shows again.
    await ada.mouse.move(300, 300);
    await expect.poll(async () => (await cursors(bo)).map(({ voice }) => voice), { timeout: 1000 }).toEqual(["muted"]);
    // Audio in the jitter buffer still plays after the mute, and a busy WebKit takes over 500 ms to drain it.
    await expect.poll(() => loudness(bo), { message: "the mute silences Ada", timeout: 10_000 }).toBeLessThanOrEqual(loud - 10);
    const muted = await loudness(bo);
    expect(muted, "Ada stays silent").toBeLessThanOrEqual(loud - 10);
    await ada.getByTestId("voice-mute").click();
    await expect(ada.getByTestId("voice-mute")).toHaveText("Mute");
    await expect.poll(() => loudness(bo), { message: "Ada sounds again", timeout: 10_000 }).toBeGreaterThanOrEqual(muted + 10);

    await ada.getByTestId("voice-leave").click();
    await expect(ada.getByTestId("voice-join")).toBeVisible();
    await expect.poll(async () => (await stats(bo)).length, { timeout: 1000 }).toBe(0);
    expect(await stats(ada)).toEqual([]);
  });

  test("a closed page ends its voice on the other side", async ({ browser, board }) => {
    const ada = await open(browser, board, "Ada");
    const bo = await open(browser, board, "Bo");
    await joinVoice(ada);
    await joinVoice(bo);
    await expect.poll(() => heard(bo), { timeout: 10_000 }).toHaveLength(1);
    await ada.context().close();
    await expect.poll(async () => (await stats(bo)).length, { timeout: 1000 }).toBe(0);
    await expect.poll(async () => (await people(bo)).map(({ name }) => name)).toEqual(["Bo Tester"]);
  });

  test("a blocked microphone shows a message and stays out of voice", async ({ browser, board }) => {
    const blocked = (page: Page) =>
      page.addInitScript(() => {
        // On the prototype, since WebKit can drop a change to `navigator.mediaDevices` itself.
        MediaDevices.prototype.getUserMedia = () => Promise.reject(new DOMException("Permission denied", "NotAllowedError"));
      });
    const ada = await open(browser, board, "Ada", { before: blocked });
    const bo = await open(browser, board, "Bo");
    await ada.getByTestId("voice-join").click();
    await expect(ada.getByTestId("voice-error")).toHaveText("Microphone blocked");
    await expect(ada.getByTestId("voice-join")).toBeVisible();
    await ada.mouse.move(200, 200);
    await expect.poll(async () => (await cursors(bo)).map(({ voice }) => voice), { timeout: 1000 }).toEqual(["off"]);
    await expect(bo.getByTestId("voice-roster")).toBeHidden();
  });
});
