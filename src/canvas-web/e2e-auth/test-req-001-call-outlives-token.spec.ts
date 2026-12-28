import type { Page } from "@playwright/test";
import { expect, test } from "../e2e/boards.ts";
import { TOKEN_LIFESPAN_SECONDS } from "./global-setup.ts";
import { boardId, inviteFrom, signedInPage, user } from "./sign-in.ts";

type Camera = { x: number; y: number; scale: number };
type Hooks = {
  __voice?: { peers: () => Promise<{ connectionState: string; bytesReceived: number }[]>; clientId: () => number; status: () => string };
  __board?: { camera: () => Camera };
};

const received = (page: Page) =>
  page.evaluate(async () => {
    const all = (await (window as unknown as Hooks).__voice?.peers()) ?? [];
    return all.filter((p) => p.connectionState === "connected").reduce((sum, p) => sum + p.bytesReceived, 0);
  });
const camera = (page: Page) => page.evaluate(() => (window as unknown as Hooks).__board?.camera());
const session = (page: Page) =>
  page.evaluate(() => ({ id: (window as unknown as Hooks).__voice?.clientId(), status: (window as unknown as Hooks).__voice?.status() }));

test("req-001-session-continuity AC-1: a call and a view outlive the access token", async ({ browser }) => {
  test.setTimeout((TOKEN_LIFESPAN_SECONDS + 90) * 1000);
  const board = boardId("renew");
  const one = await signedInPage(await browser.newContext(), board, user(8));
  const two = await signedInPage(await browser.newContext(), await inviteFrom(one), user(9));
  for (const page of [one, two]) {
    await page.getByTestId("voice-join").click();
    await expect(page.getByTestId("voice-leave")).toBeVisible();
  }
  await expect.poll(() => received(one), { timeout: 15_000 }).toBeGreaterThan(0);

  const start = await camera(one);
  await panBoard(one);
  const panned = await camera(one);
  expect(panned).not.toEqual(start);
  const before = await session(one);

  // Both first tokens expire inside this wait, so only a renewal on the open socket keeps the call.
  await one.waitForTimeout((TOKEN_LIFESPAN_SECONDS + 10) * 1000);

  expect(await session(one)).toEqual(before);
  expect(before.status).toBe("on");
  expect(await camera(one)).toEqual(panned);
  const heard = await received(one);
  await expect.poll(() => received(one), { timeout: 5_000 }).toBeGreaterThan(heard);
});

/** Pans with the wheel, as a trackpad does. */
async function panBoard(page: Page): Promise<void> {
  await page.getByTestId("board-canvas").hover();
  await page.mouse.wheel(120, 80);
}
