import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type RemoteCursor = { name: string; x: number; y: number };
type BoardHook = { remoteCursors: () => RemoteCursor[] };

function boardId(): string {
  return `overlay-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

async function openBoard(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${id}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible();
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

function cursors(page: Page): Promise<RemoteCursor[]> {
  return page.evaluate(() => (window as unknown as { __board?: BoardHook }).__board?.remoteCursors() ?? []);
}

test.describe("req-001-cursor-over-editor: a cursor over an overlay stays visible", () => {
  test("AC-1: the cursor stays over the open editor", async ({ browser }) => {
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);
    await a.getByTestId("board-canvas").dblclick({ position: { x: 300, y: 200 } });
    const editor = a.getByTestId("note-editor");
    await expect(editor).toBeVisible();
    const box = await editor.boundingBox();
    if (!box) throw new Error("no editor box");
    const x = Math.round(box.x + box.width / 2);
    const y = Math.round(box.y + box.height / 2);

    await a.mouse.move(x, Math.round(box.y + box.height + 40));
    await a.mouse.move(x, y, { steps: 4 });
    await a.waitForTimeout(300);
    await expect.poll(() => cursors(b), { timeout: 1000 }).toEqual([expect.objectContaining({ x, y })]);
  });

  test("AC-2: the cursor goes when the pointer leaves the board", async ({ browser }) => {
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);
    await a.mouse.move(200, 200);
    await expect.poll(async () => (await cursors(b)).length, { timeout: 1000 }).toBe(1);
    await a.locator(".board").dispatchEvent("pointerleave");
    await expect.poll(async () => (await cursors(b)).length, { timeout: 1000 }).toBe(0);
  });
});
