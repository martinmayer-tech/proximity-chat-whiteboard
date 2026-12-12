import type { Page } from "@playwright/test";
import { expect, test } from "./boards.ts";
import { boardId, openBuiltBoard } from "./built-page.ts";

async function addNote(page: Page, text: string): Promise<void> {
  await page.getByTestId("board-canvas").dblclick({ position: { x: 300, y: 200 } });
  const editor = page.getByTestId("note-editor");
  await expect(editor).toBeVisible();
  await editor.fill(text);
  await editor.press("Enter");
  await expect(editor).toBeHidden();
}

test.describe("req-002-csp-board: the built page works under its policy", () => {
  test("AC-1: the built page carries the policy and adds a note with no violation", async ({ browser }) => {
    const { page, violations } = await openBuiltBoard(browser, boardId());
    const meta = page.locator('meta[http-equiv="Content-Security-Policy"]');
    await expect(meta).toHaveAttribute("content", /script-src 'self';/, { timeout: 1_000 });
    await expect(meta).toHaveAttribute("content", /connect-src 'self' ws:\/\/127\.0\.0\.1:1234/);

    await expect(page.getByTestId("empty-hint")).toBeVisible();
    await addNote(page, "under policy");
    await expect(page.getByTestId("empty-hint")).toBeHidden();

    expect(violations).toEqual([]);
  });

  test("AC-2: a note syncs between two built pages with no violation", async ({ browser }) => {
    const id = boardId();
    const a = await openBuiltBoard(browser, id);
    const b = await openBuiltBoard(browser, id);
    await expect(b.page.getByTestId("empty-hint")).toBeVisible();

    await addNote(a.page, "synced");

    await expect(b.page.getByTestId("empty-hint")).toBeHidden({ timeout: 10_000 });
    expect([...a.violations, ...b.violations]).toEqual([]);
  });
});
