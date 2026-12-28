import type { Page } from "@playwright/test";
import { TOKEN_LIFESPAN_SECONDS } from "./global-setup.ts";
import { boardId, inviteFrom, signedInPage, user } from "./sign-in.ts";
import { expect, joinVoice, session, stats, test } from "./voice.ts";

type Camera = { x: number; y: number; scale: number };
type Hooks = { __board?: { camera: () => Camera } };

const received = async (page: Page) => (await stats(page)).reduce((sum, { bytesReceived }) => sum + bytesReceived, 0);
const camera = (page: Page) => page.evaluate(() => (window as unknown as Hooks).__board?.camera());

test("req-001-session-continuity AC-1: a call and a view outlive the access token", async ({ browser }) => {
  test.setTimeout((TOKEN_LIFESPAN_SECONDS + 90) * 1000);
  const board = boardId("renew");
  const one = await signedInPage(await browser.newContext(), board, user(8));
  const two = await signedInPage(await browser.newContext(), await inviteFrom(one), user(9));
  for (const page of [one, two]) await joinVoice(page);
  await expect.poll(() => received(one), { timeout: 15_000 }).toBeGreaterThan(0);

  const start = await camera(one);
  await panBoard(one);
  const panned = await camera(one);
  expect(panned).not.toEqual(start);
  const before = await session(one);
  expect(before.id).toMatch(/./);
  expect(before.status).toBe("on");

  // Both first tokens expire inside this wait, so only a renewal on the open sockets keeps the board and the call.
  await one.waitForTimeout((TOKEN_LIFESPAN_SECONDS + 10) * 1000);

  // The same peer id proves that the page never had to join the space again.
  expect(await session(one)).toEqual(before);
  expect(await camera(one)).toEqual(panned);
  const heard = await received(one);
  await expect.poll(() => received(one), { timeout: 5_000 }).toBeGreaterThan(heard);
});

/** Pans with the wheel, as a trackpad does. */
async function panBoard(page: Page): Promise<void> {
  await page.getByTestId("board-canvas").hover();
  await page.mouse.wheel(120, 80);
}
