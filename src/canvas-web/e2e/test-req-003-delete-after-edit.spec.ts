import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type BoardHook = { listNotes: () => { id: string; text: string }[] };

function boardId(): string {
  return `e2e-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

async function openBoard(browser: Browser): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${boardId()}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

function noteCount(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { __board?: BoardHook }).__board?.listNotes().length ?? -1);
}

/** Adds a note at screen (300, 200), selects it, then opens its editor. */
async function editNewNote(page: Page): Promise<void> {
  const canvas = page.getByTestId("board-canvas");
  await canvas.dblclick({ position: { x: 300, y: 200 } });
  await page.getByTestId("note-editor").fill("x");
  await page.getByTestId("note-editor").press("Enter");
  await canvas.click({ position: { x: 350, y: 250 } });
  await canvas.dblclick({ position: { x: 350, y: 250 } });
  await expect(page.getByTestId("note-editor")).toBeFocused();
}

test.describe("req-003-delete-after-edit: delete keys work after an edit", () => {
  test("AC-1: Delete works after Enter", async ({ browser }) => {
    const page = await openBoard(browser);
    await editNewNote(page);
    await page.keyboard.type("y");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("note-selection")).toBeVisible();
    await page.keyboard.press("Delete");
    await expect.poll(() => noteCount(page)).toBe(0);
  });

  test("AC-2: Backspace works after Escape", async ({ browser }) => {
    const page = await openBoard(browser);
    await editNewNote(page);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("note-selection")).toBeVisible();
    await page.keyboard.press("Backspace");
    await expect.poll(() => noteCount(page)).toBe(0);
  });
});
