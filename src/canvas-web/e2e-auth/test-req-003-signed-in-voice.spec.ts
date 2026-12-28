import type { Page } from "@playwright/test";
import { expect, test } from "../e2e/boards.ts";
import { boardId, inviteFrom, signedInPage, user } from "./sign-in.ts";

type PeerStats = { clientId: number; connectionState: string; bytesReceived: number };
type VoiceHook = { peers: () => Promise<PeerStats[]>; clientId: () => number };

function peers(page: Page): Promise<PeerStats[]> {
  return page.evaluate(() => (window as unknown as { __voice?: VoiceHook }).__voice?.peers() ?? Promise.resolve([]));
}

function clientId(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { __voice?: VoiceHook }).__voice?.clientId() ?? -1);
}

async function joinVoice(page: Page): Promise<void> {
  await page.getByTestId("voice-join").click();
  await expect(page.getByTestId("voice-leave")).toBeVisible();
}

/** The client ids this page receives audio from. */
async function hearing(page: Page): Promise<number[]> {
  return (await peers(page))
    .filter((p) => p.connectionState === "connected" && p.bytesReceived > 0)
    .map((p) => p.clientId)
    .sort((a, b) => a - b);
}

test("req-003-signed-in-voice AC-1 and AC-2: two people link, and one person's tabs don't", async ({ browser }) => {
  const board = boardId("voice");
  const barbara = await browser.newContext();
  const tabOne = await signedInPage(barbara, board, user(6));
  const tabTwo = await signedInPage(barbara, board, user(6));
  const ken = await signedInPage(await browser.newContext(), await inviteFrom(tabOne), user(7));

  for (const page of [tabOne, tabTwo, ken]) await joinVoice(page);
  const [one, two, other] = await Promise.all([clientId(tabOne), clientId(tabTwo), clientId(ken)]);

  await expect.poll(() => hearing(ken), { timeout: 10_000 }).toEqual([one, two].sort((a, b) => a - b));
  await expect.poll(() => hearing(tabOne), { timeout: 10_000 }).toEqual([other]);
  await expect.poll(() => hearing(tabTwo), { timeout: 10_000 }).toEqual([other]);
  expect((await peers(tabOne)).map((p) => p.clientId)).not.toContain(two);
  expect((await peers(tabTwo)).map((p) => p.clientId)).not.toContain(one);
});
