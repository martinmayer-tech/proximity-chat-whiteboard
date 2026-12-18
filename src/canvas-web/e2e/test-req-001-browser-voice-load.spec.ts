import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";
import { fakeVoiceFile } from "./fake-voice.ts";

// Browser voice load (0000073 REQ-001, ADR-0071): 8 real pages in one voice group.
const PAGES = 8;
const SETUP_MS = 60_000;
const HOLD_MS = 20_000;
const SAMPLE_MS = 2000;
/** The screen row the test uses, clear of the voice bar and the account bar. */
const ROW = 300;

const executablePath = process.env.PW_CHROMIUM_PATH;
test.use({
  launchOptions: {
    ...(executablePath ? { executablePath } : {}),
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", `--use-file-for-fake-audio-capture=${fakeVoiceFile()}`],
  },
});

type PeerStats = { clientId: number; connectionState: string; bytesReceived: number };
type Hooks = {
  __voice: { peers: () => Promise<PeerStats[]>; setLinkCap: (cap: number) => void; clientId: () => number | undefined };
};

async function openBoard(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${id}`);
  // Eight WebGL pages start one after another, and a CI runner draws them in software.
  await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

function peers(page: Page): Promise<PeerStats[]> {
  return page.evaluate(() => (window as unknown as Hooks).__voice.peers());
}

/** Each page's link count and connected count, as `linked/connected`, for a failure message. */
async function shape(pages: Page[]): Promise<string> {
  const links = await Promise.all(pages.map(peers));
  return links.map((own) => `${own.length}/${own.filter((peer) => peer.connectionState === "connected").length}`).join(" ");
}

/** Opens the group, stands each page 60 world units from the next, sets the cap, and joins voice. */
async function joinGroup(browser: Browser, cap: number | undefined): Promise<{ pages: Page[]; ids: number[] }> {
  const id = `load-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
  const pages: Page[] = [];
  for (let i = 0; i < PAGES; i++) pages.push(await openBoard(browser, id));
  for (const [i, page] of pages.entries()) {
    await page.mouse.move(200 + i * 60, ROW);
    if (cap !== undefined) await page.evaluate((value) => (window as unknown as Hooks).__voice.setLinkCap(value), cap);
  }
  for (const page of pages) {
    await page.getByTestId("voice-join").dispatchEvent("click");
    await expect(page.getByTestId("voice-leave")).toBeVisible();
  }
  const ids = await Promise.all(pages.map((page) => page.evaluate(() => (window as unknown as Hooks).__voice.clientId() ?? -1)));
  return { pages, ids };
}

/** True when each page's links fit `[min, max]`, sit at both ends, and are all connected. */
function settled(links: PeerStats[][], ids: number[], min: number, max: number): boolean {
  return links.every(
    (own, i) =>
      own.length >= min &&
      own.length <= max &&
      own.every((peer) => peer.connectionState === "connected" && links[ids.indexOf(peer.clientId)]?.some((back) => back.clientId === ids[i])),
  );
}

/** Samples every page for the hold. Each link must stay connected, keep its peer, and receive more audio. */
async function hold(pages: Page[], ids: number[], min: number, max: number): Promise<void> {
  const first = await Promise.all(pages.map(peers));
  let last = first;
  for (let waited = 0; waited < HOLD_MS; waited += SAMPLE_MS) {
    await pages[0]!.waitForTimeout(SAMPLE_MS);
    last = await Promise.all(pages.map(peers));
    expect(settled(last, ids, min, max)).toBe(true);
  }
  for (const [i, own] of first.entries()) {
    const later = last[i] ?? [];
    expect(later.map((peer) => peer.clientId).sort()).toEqual(own.map((peer) => peer.clientId).sort());
    for (const peer of own) {
      expect(later.find((next) => next.clientId === peer.clientId)!.bytesReceived).toBeGreaterThan(peer.bytesReceived);
    }
  }
}

test.describe("req-001-browser-voice-load: 8 real pages hold one voice group", () => {
  test("AC-1: under the default cap, each page holds 7 live links for 20 seconds", async ({ browser }) => {
    test.setTimeout(150_000);
    const { pages, ids } = await joinGroup(browser, undefined);
    await expect
      .poll(async () => settled(await Promise.all(pages.map(peers)), ids, PAGES - 1, PAGES - 1), { timeout: SETUP_MS, intervals: [500] })
      .toBe(true)
      .catch(async (err: unknown) => {
        throw new Error(`links never settled: ${await shape(pages)}`, { cause: err });
      });
    await hold(pages, ids, PAGES - 1, PAGES - 1);
  });

  test("AC-2: with a cap of 4, each page holds 1 to 4 live links at both ends", async ({ browser }) => {
    test.setTimeout(150_000);
    const { pages, ids } = await joinGroup(browser, 4);
    await expect
      .poll(async () => settled(await Promise.all(pages.map(peers)), ids, 1, 4), { timeout: SETUP_MS, intervals: [500] })
      .toBe(true)
      .catch(async (err: unknown) => {
        throw new Error(`links never settled: ${await shape(pages)}`, { cause: err });
      });
    await hold(pages, ids, 1, 4);
  });
});
