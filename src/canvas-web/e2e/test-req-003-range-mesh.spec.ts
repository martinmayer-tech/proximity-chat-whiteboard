import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";
import { fakeVoiceFile } from "./fake-voice.ts";
import { firstWithin } from "../src/timing.ts";

// These pages share one voice-like file as their microphone and turn off the browser's
// audio processing, for the reasons that test-req-002-positional-voices.spec.ts gives.
const executablePath = process.env.PW_CHROMIUM_PATH;
test.use({
  launchOptions: {
    ...(executablePath ? { executablePath } : {}),
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", `--use-file-for-fake-audio-capture=${fakeVoiceFile()}`],
  },
});

type Camera = { x: number; y: number; zoom: number };
type Levels = { left: number; right: number; total: number };
type PeerStats = { clientId: number; bytesReceived: number };
type Hooks = {
  __board: { camera: () => Camera };
  __voice: { peers: () => Promise<PeerStats[]>; levels: () => Levels; spatial: () => { peers: Array<{ distance: number | null; gain: number }> } };
};

/** The screen row the tests move along, clear of the voice bar and the account bar. */
const ROW = 300;

function boardId(): string {
  return `range-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

/** Opens a board, zooms out so one view spans over 2700 world units, and waits for the canvas. */
async function openBoard(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.addInitScript(() => {
    const getUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = (constraints) =>
      getUserMedia({ ...constraints, audio: { ...(typeof constraints?.audio === "object" ? constraints.audio : {}), echoCancellation: false, autoGainControl: false, noiseSuppression: false } });
  });
  await page.goto(`/#${id}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible();
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  await page.mouse.move(40, ROW);
  for (let i = 0; i < 60 && (await camera(page)).zoom > 0.4; i++) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(20);
  }
  expect((await camera(page)).zoom).toBeLessThanOrEqual(0.4);
  return page;
}

function camera(page: Page): Promise<Camera> {
  return page.evaluate(() => (window as unknown as Hooks).__board.camera());
}

/** The world x under screen x 40, where person A stands. */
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

/** Joins voice without moving the pointer, so the cursor stays where the test put it. */
async function joinVoice(page: Page): Promise<void> {
  await page.getByTestId("voice-join").dispatchEvent("click");
  await expect(page.getByTestId("voice-leave")).toBeVisible();
}

async function linkCount(page: Page): Promise<number> {
  return (await page.evaluate(() => (window as unknown as Hooks).__voice.peers())).length;
}

async function heard(page: Page): Promise<number> {
  return (await page.evaluate(() => (window as unknown as Hooks).__voice.peers())).filter((peer) => peer.bytesReceived > 0).length;
}

/** Averages the total output power over a window, in dB. */
async function level(page: Page, ms = 1500): Promise<number> {
  return page.evaluate(async (windowMs) => {
    const hook = (window as unknown as Hooks).__voice;
    let sum = 0;
    let count = 0;
    const end = performance.now() + windowMs;
    while (performance.now() < end) {
      sum += 10 ** (hook.levels().total / 10);
      count++;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    return 10 * Math.log10(sum / count);
  }, ms);
}

/** Places A at its origin and B the given distance to the right, both in voice. Returns A's world x too. */
async function twoPeople(browser: Browser, distance: number): Promise<[Page, Page, number]> {
  const id = boardId();
  const a = await openBoard(browser, id);
  const b = await openBoard(browser, id);
  expect(await camera(b)).toEqual(await camera(a));
  const start = await origin(a);
  await moveToWorld(a, start);
  await moveToWorld(b, start + distance);
  await joinVoice(a);
  await joinVoice(b);
  return [a, b, start];
}

test.describe("req-003-range-mesh: voices link and play only within range", () => {
  test("AC-1: a voice peer 2500 units away has no link and no sound", async ({ browser }) => {
    const [a, b] = await twoPeople(browser, 2500);
    await a.waitForTimeout(3000);
    expect(await linkCount(a)).toBe(0);
    expect(await linkCount(b)).toBe(0);
    expect(await level(a)).toBeLessThan(-100);
  });

  test("AC-2: a peer that moves inside 2000 units gets a link and is heard", async ({ browser }) => {
    const [a, b, start] = await twoPeople(browser, 2500);
    await a.waitForTimeout(1000);
    expect(await linkCount(a)).toBe(0);
    // A busy runner can slow one link, so the check takes up to three entries (ADR-0048).
    const entry = async (): Promise<number> => {
      await moveToWorld(b, start + 2500);
      await expect.poll(() => linkCount(a), { timeout: 5000, intervals: [50] }).toBe(0);
      const started = Date.now();
      await moveToWorld(b, start + 300);
      await expect.poll(() => heard(a), { timeout: 6000, intervals: [50] }).toBe(1);
      await expect.poll(() => heard(b), { timeout: 6000, intervals: [50] }).toBe(1);
      return Date.now() - started;
    };
    const linked = await firstWithin(entry, (ms) => ms, 2999, 3);
    expect(linked.measure).toBeLessThan(3000);
    expect(await level(a)).toBeGreaterThan(-80);
  });

  test("AC-3: the link stays silent up to 2400 units, closes beyond, and survives a pointer leave", async ({ browser }) => {
    const [a, b, start] = await twoPeople(browser, 300);
    await expect.poll(() => heard(a), { timeout: 5000, intervals: [50] }).toBe(1);
    await a.waitForTimeout(500);
    const near = await level(a);

    await b.getByTestId("board-canvas").dispatchEvent("pointerleave");
    await b.waitForTimeout(1000);
    expect(await linkCount(a)).toBe(1);
    expect(await linkCount(b)).toBe(1);

    await moveToWorld(b, start + 2200);
    await expect.poll(async () => (await a.evaluate(() => (window as unknown as Hooks).__voice.spatial())).peers[0]?.gain, { timeout: 2000 }).toBe(0);
    await a.waitForTimeout(500);
    expect(await linkCount(a)).toBe(1);
    expect(near - (await level(a))).toBeGreaterThanOrEqual(40);

    const started = Date.now();
    await moveToWorld(b, start + 2600);
    await expect.poll(() => linkCount(a), { timeout: 1000, intervals: [20] }).toBe(0);
    await expect.poll(() => linkCount(b), { timeout: 1000, intervals: [20] }).toBe(0);
    expect(Date.now() - started).toBeLessThan(1000);
  });
});
