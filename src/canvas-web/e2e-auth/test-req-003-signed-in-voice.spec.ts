import { boardId, inviteFrom, signedInPage, user } from "./sign-in.ts";
import { expect, hearing, joinVoice, session, stats, test } from "./voice.ts";

test("req-003-signed-in-voice AC-1 and AC-2: two people hear each other, and one person's tabs don't", async ({ browser }) => {
  const board = boardId("voice");
  const barbara = await browser.newContext();
  const tabOne = await signedInPage(barbara, board, user(6));
  const tabTwo = await signedInPage(barbara, board, user(6));
  const ken = await signedInPage(await browser.newContext(), await inviteFrom(tabOne), user(7));

  for (const page of [tabOne, tabTwo, ken]) await joinVoice(page);
  const [one, two, other] = await Promise.all([tabOne, tabTwo, ken].map(async (page) => (await session(page)).id ?? ""));

  await expect.poll(() => hearing(ken), { timeout: 10_000 }).toEqual([one, two].sort());
  await expect.poll(() => hearing(tabOne), { timeout: 10_000 }).toEqual([other]);
  await expect.poll(() => hearing(tabTwo), { timeout: 10_000 }).toEqual([other]);
  expect((await stats(tabOne)).map(({ peerId }) => peerId)).not.toContain(two);
  expect((await stats(tabTwo)).map(({ peerId }) => peerId)).not.toContain(one);
});
