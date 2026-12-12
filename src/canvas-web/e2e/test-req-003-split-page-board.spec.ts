import type { Page } from "@playwright/test";
import { expect, test } from "./boards.ts";
import { boardId, BUILT_URL, openBuiltBoard } from "./built-page.ts";

async function addNote(page: Page, text: string): Promise<void> {
  await page.getByTestId("board-canvas").dblclick({ position: { x: 300, y: 200 } });
  const editor = page.getByTestId("note-editor");
  await expect(editor).toBeVisible();
  await editor.fill(text);
  await editor.press("Enter");
  await expect(editor).toBeHidden();
}

test.describe("req-003-split-page-board: the split built page works", () => {
  test("AC-1: the page fetches the react, sync, and auth chunks from its own origin", async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const scripts: { url: string; status: number }[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script") scripts.push({ url: response.url(), status: response.status() });
    });
    await page.goto(`${BUILT_URL}/#${boardId()}`);
    await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });

    for (const group of ["react", "sync", "auth"]) {
      const found = scripts.filter((script) => new URL(script.url).pathname.startsWith(`/assets/${group}-`));
      expect(found, group).toHaveLength(1);
      expect(found[0]?.status).toBe(200);
    }
    expect(scripts.every((script) => script.url.startsWith(`${BUILT_URL}/`))).toBe(true);
    await context.close();
  });

  test("AC-2: a note syncs between two split pages with no violation", async ({ browser }) => {
    const id = boardId();
    const a = await openBuiltBoard(browser, id);
    const b = await openBuiltBoard(browser, id);
    await expect(b.page.getByTestId("empty-hint")).toBeVisible();

    await addNote(a.page, "split");

    await expect(b.page.getByTestId("empty-hint")).toBeHidden({ timeout: 10_000 });
    expect([...a.violations, ...b.violations]).toEqual([]);
  });
});
