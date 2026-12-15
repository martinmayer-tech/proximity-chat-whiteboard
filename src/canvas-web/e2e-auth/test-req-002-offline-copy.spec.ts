import type { Page } from "@playwright/test";
import { expect, test } from "../e2e/boards.ts";
import { boardId, signedInPage, user } from "./sign-in.ts";

function databases(page: Page): Promise<string[]> {
  return page.evaluate(async () => (await indexedDB.databases()).map((db) => db.name ?? ""));
}

test("req-002-offline-copy AC-1 and AC-2: the copy carries the subject, and sign-out deletes it", async ({ browser }) => {
  const board = boardId("offline");
  const page = await signedInPage(await browser.newContext(), board, user(5));
  await page.getByTestId("board-canvas").dblclick({ position: { x: 300, y: 200 } });
  await page.getByTestId("note-editor").fill("kept offline");
  await page.getByTestId("note-editor").press("Enter");

  let copy = "";
  await expect
    .poll(async () => {
      copy = (await databases(page)).find((name) => name.startsWith("offline:") && name.endsWith(`:${board}`)) ?? "";
      return copy;
    })
    .not.toBe("");
  const subject = decodeURIComponent(copy.slice("offline:".length, -`:${board}`.length));
  expect(subject).toMatch(/^[0-9a-f-]{36}$/);
  expect(await databases(page)).not.toContain(board);

  await page.getByTestId("sign-out").click();
  await expect(page.getByTestId("sign-in")).toBeVisible({ timeout: 15_000 });
  expect((await databases(page)).filter((name) => name.includes(encodeURIComponent(subject)))).toEqual([]);
});
