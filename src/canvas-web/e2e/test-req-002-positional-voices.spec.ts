import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";
import { fakeVoiceFile } from "./fake-voice.ts";
import { firstWithin } from "../src/timing.ts";

// The default fake microphone beeps in short narrow-band bursts, which give noisy ear
// levels and little level difference between ears. These tests play a voice-like file
// instead. Every page in one browser shares that file as its microphone, so each page
// would receive its peer's voice as a delayed copy of its own input, and echo
// cancellation would remove it. Gain control and noise suppression would also drift
// the level between measurements, as they adapt to the repeating file. All three are
// browser features outside this requirement, so these pages turn them off.
const executablePath = process.env.PW_CHROMIUM_PATH;
test.use({
  launchOptions: {
    ...(executablePath ? { executablePath } : {}),
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", `--use-file-for-fake-audio-capture=${fakeVoiceFile()}`],
  },
});

type Point = { x: number; y: number; z: number };
type Spatial = { listener: Point; peers: Array<{ clientId: number } & Point> };
type Levels = { left: number; right: number; total: number };
type VoiceHook = { spatial: () => Spatial; levels: () => Levels };

function boardId(): string {
  return `spatial-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

async function joinVoice(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.addInitScript(() => {
    const getUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = (constraints) =>
      getUserMedia({ ...constraints, audio: { ...(typeof constraints?.audio === "object" ? constraints.audio : {}), echoCancellation: false, autoGainControl: false, noiseSuppression: false } });
  });
  await page.goto(`/#${id}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible();
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  await page.getByTestId("voice-join").click();
  await expect(page.getByTestId("voice-leave")).toBeVisible();
  return page;
}

function spatial(page: Page): Promise<Spatial> {
  return page.evaluate(() => (window as unknown as { __voice: VoiceHook }).__voice.spatial());
}

/**
 * Averages the output power over a window, in dB. `left` and `right` cover 2 to 8 kHz, where
 * the head shadows sound. `total` covers both ears at all frequencies.
 */
async function earLevels(page: Page, ms = 2000): Promise<Levels> {
  return page.evaluate(async (windowMs) => {
    const hook = (window as unknown as { __voice: VoiceHook }).__voice;
    const sum = { left: 0, right: 0, total: 0 };
    let count = 0;
    const end = performance.now() + windowMs;
    while (performance.now() < end) {
      const level = hook.levels();
      for (const key of ["left", "right", "total"] as const) sum[key] += 10 ** (level[key] / 10);
      count++;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    const db = (power: number) => 10 * Math.log10(power / count);
    return { left: db(sum.left), right: db(sum.right), total: db(sum.total) };
  }, ms);
}

/** Moves a page's pointer to a world point. The default camera maps world units 1:1 to screen pixels. */
async function moveTo(page: Page, x: number, y: number): Promise<void> {
  await page.mouse.move(x, y);
}

async function waitForPeerAt(page: Page, x: number, z: number, timeout = 2000): Promise<number> {
  const started = Date.now();
  await expect
    .poll(async () => (await spatial(page)).peers.some((peer) => Math.abs(peer.x - x) < 1 && Math.abs(peer.z - z) < 1), { timeout, intervals: [20] })
    .toBe(true);
  return Date.now() - started;
}

/** Waits for a panner to reach its target, then for the analyser window to hold only the new place. */
function settle(page: Page): Promise<void> {
  return page.waitForTimeout(500);
}

async function connected(page: Page, count: number): Promise<void> {
  await expect
    .poll(async () => (await page.evaluate(() => (window as unknown as { __voice: { peers: () => Promise<Array<{ bytesReceived: number }>> } }).__voice.peers())).filter((p) => p.bytesReceived > 0).length, { timeout: 5000 })
    .toBe(count);
}

test.describe("req-002-positional-voices: each voice plays from its cursor", () => {
  test("AC-1: a voice to the right plays louder in the right ear, and to the left in the left ear", async ({ browser }) => {
    const id = boardId();
    const a = await joinVoice(browser, id);
    const b = await joinVoice(browser, id);
    await connected(a, 1);
    await moveTo(a, 640, 360);
    await moveTo(b, 1240, 360);
    await waitForPeerAt(a, 1240, 360);
    await settle(a);
    expect((await spatial(a)).listener).toEqual({ x: 640, y: 0, z: 360 });
    const right = await earLevels(a);
    expect(right.right - right.left).toBeGreaterThanOrEqual(6);

    await moveTo(b, 40, 360);
    await waitForPeerAt(a, 40, 360);
    await settle(a);
    const left = await earLevels(a);
    expect(left.left - left.right).toBeGreaterThanOrEqual(6);
  });

  test("AC-2: a voice farther away plays quieter, and zoom leaves the level alone", async ({ browser }) => {
    const id = boardId();
    const a = await joinVoice(browser, id);
    const b = await joinVoice(browser, id);
    await connected(a, 1);
    await moveTo(a, 40, 360);
    await moveTo(b, 340, 360);
    await waitForPeerAt(a, 340, 360);
    await settle(a);
    const near = await earLevels(a);
    await moveTo(b, 1240, 360);
    await waitForPeerAt(a, 1240, 360);
    await settle(a);
    const far = await earLevels(a);
    expect(near.total - far.total).toBeGreaterThanOrEqual(9);

    const before = await spatial(a);
    await a.mouse.wheel(0, -300);
    await a.waitForTimeout(300);
    expect(await spatial(a)).toEqual(before);
    // A busy runner can skew one level read, so the check takes up to three (ADR-0048).
    const zoomed = await firstWithin(() => earLevels(a), (levels) => Math.abs(levels.total - far.total), 1, 3);
    expect(zoomed.measure).toBeLessThanOrEqual(1);
  });

  test("AC-3: each voice has its own panner at its own cursor", async ({ browser }) => {
    const id = boardId();
    const a = await joinVoice(browser, id);
    const b = await joinVoice(browser, id);
    const c = await joinVoice(browser, id);
    await connected(a, 2);
    await moveTo(a, 640, 360);
    await moveTo(b, 140, 300);
    await moveTo(c, 1140, 420);
    await waitForPeerAt(a, 140, 300);
    await waitForPeerAt(a, 1140, 420);
    const { peers } = await spatial(a);
    expect(peers).toHaveLength(2);
    expect(new Set(peers.map((peer) => peer.clientId)).size).toBe(2);
    const levels = await earLevels(a);
    expect(levels.left).toBeGreaterThan(-100);
    expect(levels.right).toBeGreaterThan(-100);
  });

  test("NFR-001: a remote cursor move reaches its panner within 200 ms", async ({ browser }) => {
    const id = boardId();
    const a = await joinVoice(browser, id);
    const b = await joinVoice(browser, id);
    await connected(a, 1);
    await moveTo(b, 500, 200);
    await waitForPeerAt(a, 500, 200);
    await moveTo(b, 900, 500);
    expect(await waitForPeerAt(a, 900, 500)).toBeLessThan(200);
  });
});
