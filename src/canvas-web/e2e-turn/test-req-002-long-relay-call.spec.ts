import type { Browser, Page } from "@playwright/test";
import { expect, test } from "../e2e/boards.ts";

type PeerStats = { connectionState: string; bytesReceived: number; pathType: string | null };
type VoiceHook = { peers: () => Promise<PeerStats[]> };

// The relay suite mints 60-second credentials, and coturn caps allocations at 30 seconds (ADR-0074).
// coturn keeps a live allocation past expiry, but a link opened later needs fresh credentials.
const PAST_EXPIRY_MS = 75_000;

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

function connected(page: Page, count: number): Promise<void> {
  return expect
    .poll(async () => (await peers(page)).filter((p) => p.connectionState === "connected" && p.bytesReceived > 0 && p.pathType === "relay").length, {
      timeout: 20_000,
    })
    .toBe(count);
}

test("req-002-long-relay-call AC-1: a long relay-only call keeps its link and opens new ones past expiry", async ({ browser }) => {
  test.skip(process.env.TURN_TRANSPORT === "tls", "The plain relay run covers renewal");
  test.setTimeout(PAST_EXPIRY_MS + 90_000);
  const id = `renew-${Date.now().toString(36)}`;
  const a = await openBoard(browser, id);
  const b = await openBoard(browser, id);
  for (const page of [a, b]) await connected(page, 1);
  const before = (await peers(a))[0]!.bytesReceived;
  await a.waitForTimeout(PAST_EXPIRY_MS);
  // The first link outlived its credential with no drop.
  const [held] = await peers(a);
  expect(held?.connectionState).toBe("connected");
  expect(held!.bytesReceived).toBeGreaterThan(before);
  // A third page joins. Pages a and b open their new links with renewed credentials.
  const c = await openBoard(browser, id);
  for (const page of [a, b, c]) await connected(page, 2);
});
