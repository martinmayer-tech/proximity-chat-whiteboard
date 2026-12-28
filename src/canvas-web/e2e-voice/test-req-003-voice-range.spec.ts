import type { Browser, Page } from "@playwright/test";
import { firstWithin } from "../src/timing.ts";
import { camera, expect, heard, joinVoice, levels, open, stats, targets, test, type Board } from "./people.ts";

/** The screen row the tests move along, clear of the voice bar and the account bar. */
const ROW = 300;

/** Opens the board, and zooms out so one view spans over 2700 world units. */
async function openWide(browser: Browser, board: Board, name: string): Promise<Page> {
  const page = await open(browser, board, name);
  await page.mouse.move(40, ROW);
  for (let i = 0; i < 60 && (await camera(page)).zoom > 0.4; i++) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(20);
  }
  expect((await camera(page)).zoom).toBeLessThanOrEqual(0.4);
  return page;
}

/** The world x under screen x 40, where Ada stands. */
async function origin(page: Page): Promise<number> {
  const { x, zoom } = await camera(page);
  return x + 40 / zoom;
}

/** Moves the pointer to a world x on the test row. Both pages zoom the same way, so they share the row. */
async function moveToWorld(page: Page, worldX: number): Promise<void> {
  const { x, zoom } = await camera(page);
  const screenX = (worldX - x) * zoom;
  expect(screenX).toBeGreaterThanOrEqual(0);
  expect(screenX).toBeLessThanOrEqual(1280);
  await page.mouse.move(screenX, ROW);
}

/** The number of voices whose stream LiveKit sends to this page. */
const streams = async (page: Page) => (await stats(page)).length;
const loudness = async (page: Page) => (await levels(page)).total;

/** Places Ada at her origin and Bo the given distance to the right, both in voice. Returns Ada's world x too. */
async function twoPeople(browser: Browser, board: Board, distance: number): Promise<[Page, Page, number]> {
  const ada = await openWide(browser, board, "Ada");
  const bo = await openWide(browser, board, "Bo");
  expect(await camera(bo)).toEqual(await camera(ada));
  const start = await origin(ada);
  await moveToWorld(ada, start);
  await moveToWorld(bo, start + distance);
  await joinVoice(ada);
  await joinVoice(bo);
  return [ada, bo, start];
}

test.describe("req-002-board-voice: voices arrive and play only within range", () => {
  test("a voice 2500 units away sends no stream and no sound, and one that comes near is heard", async ({ browser, board }) => {
    const [ada, bo, start] = await twoPeople(browser, board, 2500);
    await ada.waitForTimeout(3000);
    expect(await streams(ada)).toBe(0);
    expect(await streams(bo)).toBe(0);
    expect(await loudness(ada)).toBeLessThan(-100);

    // A busy runner can slow one entry, so the check takes up to three (ADR-0048).
    const entry = async (): Promise<number> => {
      await moveToWorld(bo, start + 2500);
      await expect.poll(() => streams(ada), { timeout: 5000, intervals: [50] }).toBe(0);
      const started = Date.now();
      await moveToWorld(bo, start + 300);
      await expect.poll(async () => (await heard(ada)).length, { timeout: 6000, intervals: [50] }).toBe(1);
      await expect.poll(async () => (await heard(bo)).length, { timeout: 6000, intervals: [50] }).toBe(1);
      return Date.now() - started;
    };
    const entered = await firstWithin(entry, (ms) => ms, 2999, 3);
    expect(entered.measure).toBeLessThan(3000);
    expect(await loudness(ada)).toBeGreaterThan(-80);
  });

  test("the stream stays silent up to 2400 units, closes beyond, and survives a pointer leave", async ({ browser, board }) => {
    const [ada, bo, start] = await twoPeople(browser, board, 300);
    await expect.poll(async () => (await heard(ada)).length, { timeout: 10_000, intervals: [50] }).toBe(1);
    await ada.waitForTimeout(500);
    const near = await loudness(ada);

    await bo.getByTestId("board-canvas").dispatchEvent("pointerleave");
    await bo.waitForTimeout(1000);
    expect(await streams(ada)).toBe(1);
    expect(await streams(bo)).toBe(1);

    await moveToWorld(bo, start + 2200);
    await expect.poll(async () => (await targets(ada)).voices[0]?.gain, { timeout: 2000 }).toBe(0);
    await ada.waitForTimeout(500);
    expect(await streams(ada)).toBe(1);
    expect(near - (await loudness(ada))).toBeGreaterThanOrEqual(40);

    // The voice is silent since 2000 units. LiveKit needs about 300 ms to end a stream, and a CI runner took 1.2 s in all.
    const started = Date.now();
    await moveToWorld(bo, start + 2600);
    await expect.poll(() => streams(ada), { timeout: 2000, intervals: [20] }).toBe(0);
    await expect.poll(() => streams(bo), { timeout: 2000, intervals: [20] }).toBe(0);
    expect(Date.now() - started).toBeLessThan(2000);
  });
});
