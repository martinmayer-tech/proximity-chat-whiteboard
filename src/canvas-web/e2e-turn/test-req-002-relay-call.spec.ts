import type { Browser, Page } from "@playwright/test";
import { expect, test } from "../e2e/boards.ts";

type PeerStats = { connectionState: string; bytesReceived: number; pathType: string | null; relayProtocol: string | null };
type VoiceHook = { peers: () => Promise<PeerStats[]> };

async function openBoard(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${id}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible();
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  await page.getByTestId("voice-join").click();
  await expect(page.getByTestId("voice-leave")).toBeVisible();
  return page;
}

function peers(page: Page): Promise<PeerStats[]> {
  return page.evaluate(() => (window as unknown as { __voice?: VoiceHook }).__voice?.peers() ?? Promise.resolve([]));
}

test("req-002-relay-call AC-1 and AC-2: a relay-only call connects, and only the relay carries it", async ({ browser }) => {
  const id = `relay-${Date.now().toString(36)}`;
  const a = await openBoard(browser, id);
  const b = await openBoard(browser, id);

  for (const page of [a, b]) {
    await expect
      .poll(async () => (await peers(page)).map((p) => p.connectionState === "connected" && p.bytesReceived > 0), { timeout: 15_000 })
      .toEqual([true]);
  }
  for (const page of [a, b]) {
    await expect.poll(async () => (await peers(page)).map((p) => p.pathType), { timeout: 5000 }).toEqual(["relay"]);
  }
  // With TURN_TRANSPORT=tls the page has only a turns: URL, so each link must reach the relay over TLS (ADR-0073).
  if (process.env.TURN_TRANSPORT === "tls") {
    for (const page of [a, b]) {
      await expect.poll(async () => (await peers(page)).map((p) => p.relayProtocol), { timeout: 5000 }).toEqual(["tls"]);
    }
  }
});
