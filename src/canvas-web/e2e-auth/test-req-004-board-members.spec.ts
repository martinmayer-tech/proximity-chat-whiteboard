import type { Page } from "@playwright/test";
import { boardId, inviteFrom, signedInPage, signIn, user } from "./sign-in.ts";
import { expect, hearing, joinVoice, people, stats, test } from "./voice.ts";

/** The note texts of a page. The board draws on a canvas, so the test hook reads them. */
function notesOn(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const hook = (window as unknown as { __board?: { listNotes: () => { text: string }[] } }).__board;
    return hook?.listNotes().map((note) => note.text) ?? [];
  });
}

test("req-004-member-page AC-1 to AC-3: an invite lets one person in, and a removal puts them out of the board and its voice", async ({ browser }) => {
  const board = boardId("members");
  const owner = await signedInPage(await browser.newContext(), board, user(10));
  await owner.getByTestId("board-canvas").dblclick({ position: { x: 300, y: 200 } });
  await owner.getByTestId("note-editor").fill("for members only");
  await owner.getByTestId("note-editor").press("Enter");

  // A stranger who knows the name sees a reason and no board.
  const strangers = await browser.newContext();
  const stranger = await signIn(strangers, board, user(11));
  await expect(stranger.getByTestId("refused-page")).toContainText("You are not a member of this board");
  await expect(stranger.getByTestId("board-canvas")).toHaveCount(0);

  // The link goes through the sign-in redirect, and its code leaves the address.
  const link = await inviteFrom(owner);
  expect(new URL(link).hash).toContain(`#${board}?invite=`);
  const members = await browser.newContext();
  const member = await signedInPage(members, link, user(12));
  await expect(member).toHaveURL(new RegExp(`#${board}$`));
  await expect.poll(() => notesOn(member)).toEqual(["for members only"]);

  // The link worked once, so the stranger can't use it. Only the fragment changes, so the open page tries it at once.
  await stranger.goto(link);
  await expect(stranger.getByTestId("refused-page")).toContainText("This invite link was used");

  // Both talk, so the removal has a voice to end (0000121 REQ-001 AC-2).
  await joinVoice(owner);
  await joinVoice(member);
  await expect.poll(() => hearing(owner), { timeout: 10_000 }).toHaveLength(1);

  await owner.getByTestId("members-toggle").click();
  const panel = owner.getByTestId("members-panel");
  await expect(panel.getByRole("listitem")).toHaveCount(2);
  await expect(panel.getByRole("listitem").first()).toContainText("Frances Tester (owner)");
  await panel.getByRole("button", { name: "Remove" }).click();
  await expect(panel.getByRole("listitem")).toHaveCount(1);
  await expect(member.getByTestId("refused-page")).toContainText("You are not a member of this board");
  await expect(member.getByTestId("board-canvas")).toHaveCount(0);
  await expect(owner.getByTestId("board-canvas")).toBeVisible();
  await expect.poll(async () => (await stats(owner)).length, { timeout: 5000 }).toBe(0);
  await expect.poll(() => people(owner)).toEqual(["Frances Tester"]);

  // The way on is a board of their own. An open member panel follows them there as its owner.
  await member.getByTestId("members-toggle").click();
  await expect(member.getByTestId("members-panel")).toContainText("You are not a member of this board");
  await member.getByTestId("new-board").click();
  await expect(member).toHaveURL(/#board-[0-9a-f]{16}$/);
  await expect(member.getByTestId("board-canvas")).toBeVisible();
  await expect(member.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  await expect(member.getByTestId("members-panel").getByRole("button", { name: "Create invite link" })).toBeVisible();
  await expect(member.getByTestId("members-panel").getByRole("alert")).toHaveCount(0);
});
