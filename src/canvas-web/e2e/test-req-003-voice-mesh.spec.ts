import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type PeerStats = { clientId: number; connectionState: string; bytesReceived: number; bytesSent: number; audioEnergy: number };
type VoiceHook = { status: () => string; muted: () => boolean; peers: () => Promise<PeerStats[]> };
type RemoteCursor = { name: string; voice: string };
type BoardHook = { remoteCursors: () => RemoteCursor[] };

function boardId(): string {
  return `voice-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

async function openBoard(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${id}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible();
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

function peers(page: Page): Promise<PeerStats[]> {
  return page.evaluate(() => (window as unknown as { __voice?: VoiceHook }).__voice?.peers() ?? Promise.resolve([]));
}

function cursors(page: Page): Promise<RemoteCursor[]> {
  return page.evaluate(() => (window as unknown as { __board?: BoardHook }).__board?.remoteCursors() ?? []);
}

test.describe("req-003-voice-mesh: voice between browsers", () => {
  test("AC-1: two people in voice receive each other's audio within 3 seconds", async ({ browser }) => {
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);

    await a.getByTestId("voice-join").click();
    await expect(a.getByTestId("voice-leave")).toBeVisible();
    await b.getByTestId("voice-join").click();
    const joined = Date.now();

    for (const page of [a, b]) {
      await expect
        .poll(async () => (await peers(page)).map((p) => p.connectionState === "connected" && p.bytesReceived > 0), {
          timeout: 3000,
          intervals: [100],
        })
        .toEqual([true]);
    }
    expect(Date.now() - joined).toBeLessThan(3000);
  });

  test("AC-2: mute stops sending and shows as muted, and leave closes the connection", async ({ browser }) => {
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);
    await a.getByTestId("voice-join").click();
    await b.getByTestId("voice-join").click();
    await expect.poll(async () => (await peers(b)).map((p) => p.bytesReceived > 0), { timeout: 3000 }).toEqual([true]);

    // A disabled track sends silence, so B's output level drops while A is muted.
    const outputLevel = () =>
      b.evaluate(async () => {
        const hook = (window as unknown as { __voice: { levels: () => { total: number } } }).__voice;
        let power = 0;
        for (let i = 0; i < 30; i++) {
          power += 10 ** (hook.levels().total / 10);
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
        return 10 * Math.log10(power / 30);
      });
    let loudLevel = -Infinity;
    await expect.poll(async () => (loudLevel = await outputLevel()), { message: "B hears A", timeout: 10_000 }).toBeGreaterThan(-60);

    await a.getByTestId("voice-mute").click();
    await expect(a.getByTestId("voice-mute")).toHaveText("Unmute");
    // The click moved the pointer onto the voice bar. Back on the canvas, the cursor shows again.
    await a.mouse.move(300, 300);
    await expect.poll(async () => (await cursors(b)).map((c) => c.voice), { timeout: 1000 }).toEqual(["muted"]);
    // Audio in B's jitter buffer still plays after the mute, and a busy WebKit takes over 500 ms to drain it.
    await expect.poll(outputLevel, { message: "the mute silences A", timeout: 10_000 }).toBeLessThanOrEqual(loudLevel - 10);
    const mutedLevel = await outputLevel();
    expect(mutedLevel, "A stays silent").toBeLessThanOrEqual(loudLevel - 10);
    await a.getByTestId("voice-mute").click();
    await expect(a.getByTestId("voice-mute")).toHaveText("Mute");
    await expect.poll(outputLevel, { message: "A sounds again", timeout: 10_000 }).toBeGreaterThanOrEqual(mutedLevel + 10);

    await a.getByTestId("voice-leave").click();
    await expect(a.getByTestId("voice-join")).toBeVisible();
    await expect.poll(async () => (await peers(b)).length, { timeout: 1000 }).toBe(0);
    expect(await peers(a)).toEqual([]);
  });

  test("a closed page drops its peer connection on the other side", async ({ browser }) => {
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);
    await a.getByTestId("voice-join").click();
    await b.getByTestId("voice-join").click();
    await expect.poll(async () => (await peers(b)).length, { timeout: 3000 }).toBe(1);
    await a.context().close();
    await expect.poll(async () => (await peers(b)).length, { timeout: 2000 }).toBe(0);
  });

  test("AC-3: a blocked microphone shows a message and stays out of voice", async ({ browser }) => {
    const id = boardId();
    const context = await browser.newContext();
    await context.addInitScript(() => {
      MediaDevices.prototype.getUserMedia = () => Promise.reject(new DOMException("Permission denied", "NotAllowedError"));
    });
    const a = await context.newPage();
    await a.goto(`/#${id}`);
    await expect(a.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
    const b = await openBoard(browser, id);

    await a.getByTestId("voice-join").click();
    await expect(a.getByTestId("voice-error")).toHaveText("Microphone blocked");
    await expect(a.getByTestId("voice-join")).toBeVisible();
    await a.mouse.move(200, 200);
    await expect.poll(async () => (await cursors(b)).map((c) => c.voice), { timeout: 1000 }).toEqual(["off"]);
  });
});
