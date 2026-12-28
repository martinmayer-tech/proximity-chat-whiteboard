import type { Browser, Page } from "@playwright/test";
import { firstWithin } from "../src/timing.ts";
import { expect, heard, joinVoice, levels, open, peerId, targets, test, type Board } from "./people.ts";

async function inVoice(browser: Browser, board: Board, name: string): Promise<Page> {
  const page = await open(browser, board, name);
  await joinVoice(page);
  return page;
}

const hears = (page: Page, count: number) => expect.poll(() => heard(page), { timeout: 10_000 }).toHaveLength(count);

/** Waits for a voice to aim at a world point. The default camera maps world units 1:1 to screen pixels. */
async function waitForVoiceAt(page: Page, x: number, z: number): Promise<number> {
  const started = Date.now();
  await expect
    .poll(async () => (await targets(page)).voices.some((voice) => Math.abs(voice.x - x) < 1 && Math.abs(voice.z - z) < 1), { timeout: 2000, intervals: [20] })
    .toBe(true);
  return Date.now() - started;
}

/** Waits for a panner to reach its target, then for the analyser window to hold only the new place. */
const settle = (page: Page) => page.waitForTimeout(500);

test.describe("req-002-positional-voices: each voice plays from its cursor", () => {
  test("AC-1: a voice to the right plays louder in the right ear, and to the left in the left ear", async ({ browser, board }) => {
    const ada = await inVoice(browser, board, "Ada");
    const bo = await inVoice(browser, board, "Bo");
    await hears(ada, 1);
    await ada.mouse.move(640, 360);
    await bo.mouse.move(1240, 360);
    await waitForVoiceAt(ada, 1240, 360);
    await settle(ada);
    expect((await targets(ada)).listener).toEqual({ x: 640, y: 0, z: 360 });
    const right = await levels(ada);
    expect(right.right - right.left).toBeGreaterThanOrEqual(6);

    await bo.mouse.move(40, 360);
    await waitForVoiceAt(ada, 40, 360);
    await settle(ada);
    const left = await levels(ada);
    expect(left.left - left.right).toBeGreaterThanOrEqual(6);
  });

  test("AC-2: a voice farther away plays quieter, and zoom leaves the level alone", async ({ browser, board }) => {
    const ada = await inVoice(browser, board, "Ada");
    const bo = await inVoice(browser, board, "Bo");
    await hears(ada, 1);
    await ada.mouse.move(40, 360);
    await bo.mouse.move(340, 360);
    await waitForVoiceAt(ada, 340, 360);
    await settle(ada);
    const near = await levels(ada);
    await bo.mouse.move(1240, 360);
    await waitForVoiceAt(ada, 1240, 360);
    await settle(ada);
    const far = await levels(ada);
    expect(near.total - far.total).toBeGreaterThanOrEqual(9);

    const before = await targets(ada);
    await ada.mouse.wheel(0, -300);
    await ada.waitForTimeout(300);
    expect(await targets(ada)).toEqual(before);
    // A busy runner can skew one level read, so the check takes up to three (ADR-0048).
    const zoomed = await firstWithin(() => levels(ada), (now) => Math.abs(now.total - far.total), 1, 3);
    expect(zoomed.measure).toBeLessThanOrEqual(1);
  });

  test("AC-3: each voice has its own place at its own cursor", async ({ browser, board }) => {
    const ada = await inVoice(browser, board, "Ada");
    const bo = await inVoice(browser, board, "Bo");
    const cy = await inVoice(browser, board, "Cy");
    await hears(ada, 2);
    await ada.mouse.move(640, 360);
    await bo.mouse.move(140, 300);
    await cy.mouse.move(1140, 420);
    await waitForVoiceAt(ada, 140, 300);
    await waitForVoiceAt(ada, 1140, 420);
    const { voices } = await targets(ada);
    const place = (id: string | undefined) => voices.filter((voice) => voice.peerId === id).map(({ x, z }) => [Math.round(x), Math.round(z)]);
    expect(voices).toHaveLength(2);
    expect(place(await peerId(bo))).toEqual([[140, 300]]);
    expect(place(await peerId(cy))).toEqual([[1140, 420]]);
    const both = await levels(ada);
    expect(both.left).toBeGreaterThan(-100);
    expect(both.right).toBeGreaterThan(-100);
  });

  test("NFR-001: a remote cursor move reaches its panner within 200 ms", async ({ browser, board }) => {
    const ada = await inVoice(browser, board, "Ada");
    const bo = await inVoice(browser, board, "Bo");
    await hears(ada, 1);
    await bo.mouse.move(500, 200);
    await waitForVoiceAt(ada, 500, 200);
    await bo.mouse.move(900, 500);
    expect(await waitForVoiceAt(ada, 900, 500)).toBeLessThan(200);
  });
});
