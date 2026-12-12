import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";
import { fakeVoiceFile } from "./fake-voice.ts";

const executablePath = process.env.PW_CHROMIUM_PATH;
test.use({
  launchOptions: {
    ...(executablePath ? { executablePath } : {}),
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", `--use-file-for-fake-audio-capture=${fakeVoiceFile()}`],
  },
});

type Camera = { x: number; y: number; zoom: number };
type Hooks = {
  __board: { camera: () => Camera };
  __voice: { peers: () => Promise<Array<{ clientId: number }>>; setLinkCap: (cap: number) => void; clientId: () => number | undefined };
};

/** The screen row the test uses, clear of the voice bar and the account bar. */
const ROW = 300;

function camera(page: Page): Promise<Camera> {
  return page.evaluate(() => (window as unknown as Hooks).__board.camera());
}

async function openBoard(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${id}`);
  // Four WebGL pages start one after another, and a CI runner draws them in software.
  await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

async function linkedIds(page: Page): Promise<number[]> {
  return (await page.evaluate(() => (window as unknown as Hooks).__voice.peers())).map((peer) => peer.clientId).sort();
}

test.describe("req-002-capped-mesh: a crowd links within the cap", () => {
  test("AC-1 and AC-2: four people near each other with a cap of 2 hold 1 or 2 links, each at both ends", async ({ browser }) => {
    test.setTimeout(90_000);
    const id = `cap-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
    const pages: Page[] = [];
    for (let i = 0; i < 4; i++) pages.push(await openBoard(browser, id));
    const view = await camera(pages[0]!);
    for (const [i, page] of pages.entries()) {
      expect(await camera(page)).toEqual(view);
      // 100 world units apart at zoom 1, so all four stand well inside the hearing radius.
      await page.mouse.move(200 + i * 100, ROW);
      await page.evaluate(() => (window as unknown as Hooks).__voice.setLinkCap(2));
    }
    for (const page of pages) {
      await page.getByTestId("voice-join").dispatchEvent("click");
      await expect(page.getByTestId("voice-leave")).toBeVisible();
    }
    const ids = await Promise.all(pages.map((page) => page.evaluate(() => (window as unknown as Hooks).__voice.clientId())));

    await expect
      .poll(async () => {
        const links = await Promise.all(pages.map(linkedIds));
        const sizesOk = links.every((peers) => peers.length >= 1 && peers.length <= 2);
        const mutual = links.every((peers, i) => peers.every((peer) => links[ids.indexOf(peer)]?.includes(ids[i]!)));
        return sizesOk && mutual;
      }, { timeout: 5000, intervals: [100] })
      .toBe(true);

    await pages[0]!.waitForTimeout(1000);
    const settled = await Promise.all(pages.map(linkedIds));
    for (const peers of settled) expect(peers.length).toBeLessThanOrEqual(2);
  });
});
