import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type BoardNote = { id: string; text: string };
type BoardHook = { listNotes: () => BoardNote[] };

function boardId(): string {
  return `switch-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

async function openBoard(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${id}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible();
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

function notes(page: Page): Promise<BoardNote[]> {
  return page.evaluate(() => (window as unknown as { __board?: BoardHook }).__board?.listNotes() ?? []);
}

test.describe("req-001-switch-keeps-text: a board switch keeps the editor's text", () => {
  test("AC-1: typed text survives a switch", async ({ browser }) => {
    const board = boardId();
    const a = await openBoard(browser, board);
    const b = await openBoard(browser, board);
    const canvas = a.getByTestId("board-canvas");
    await canvas.dblclick({ position: { x: 300, y: 200 } });
    const editor = a.getByTestId("note-editor");
    await editor.fill("first");
    await editor.press("Enter");
    await expect.poll(async () => (await notes(b)).map((n) => n.text)).toEqual(["first"]);

    await canvas.dblclick({ position: { x: 320, y: 220 } });
    await expect(editor).toBeVisible();
    await editor.press("End");
    await editor.pressSequentially(" second");
    await a.evaluate((next) => (location.hash = next), `#${boardId()}`);
    await expect.poll(async () => (await notes(b))[0]?.text, { timeout: 3000 }).toBe("first second");
  });
});
