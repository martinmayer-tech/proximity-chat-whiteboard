import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type BoardNote = { id: string; text: string };
// The dev page exposes this hook on window.__board for tests (see src/App.tsx).
type BoardHook = { listNotes: () => BoardNote[]; setNoteText: (id: string, text: string) => void };

function boardId(): string {
  return `e2e-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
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

function setText(page: Page, id: string, text: string): Promise<void> {
  return page.evaluate(([nid, t]) => (window as unknown as { __board?: BoardHook }).__board?.setNoteText(nid, t), [id, text] as const);
}

/** A adds a note with `text` at (300, 200), B sees it, and A opens its editor again. */
async function noteWithOpenEditor(browser: Browser, text: string): Promise<{ a: Page; b: Page; id: string }> {
  const board = boardId();
  const a = await openBoard(browser, board);
  const b = await openBoard(browser, board);
  const canvas = a.getByTestId("board-canvas");
  await canvas.dblclick({ position: { x: 300, y: 200 } });
  const editor = a.getByTestId("note-editor");
  await editor.fill(text);
  await editor.press("Enter");
  await expect.poll(async () => (await notes(b)).map((n) => n.text)).toEqual([text]);
  const id = (await notes(b))[0]!.id;
  await canvas.dblclick({ position: { x: 320, y: 220 } });
  await expect(editor).toBeVisible();
  await expect(editor).toHaveValue(text);
  return { a, b, id };
}

test.describe("req-003-editor-keeps-edits: the note editor keeps other people's edits", () => {
  test("AC-1: closing the editor without typing keeps a concurrent edit", async ({ browser }) => {
    const { a, b, id } = await noteWithOpenEditor(browser, "hello");
    await setText(b, id, "hello world");
    await expect.poll(async () => (await notes(a))[0]?.text).toBe("hello world");
    await a.getByTestId("note-editor").press("Enter");
    await expect(a.getByTestId("note-editor")).toBeHidden();
    // Give a wrong write time to reach B before the check.
    await a.waitForTimeout(300);
    expect((await notes(b))[0]?.text).toBe("hello world");
    expect((await notes(a))[0]?.text).toBe("hello world");
  });

  test("AC-2: edits in two places both survive", async ({ browser }) => {
    const { a, b, id } = await noteWithOpenEditor(browser, "middle");
    await setText(b, id, "start middle");
    await expect.poll(async () => (await notes(a))[0]?.text).toBe("start middle");
    const editor = a.getByTestId("note-editor");
    await editor.press("End");
    await editor.pressSequentially(" end");
    await editor.press("Enter");
    await expect.poll(async () => (await notes(b))[0]?.text).toBe("start middle end");
    expect((await notes(a))[0]?.text).toBe("start middle end");
  });

  test("AC-3: an emoji swap through the editor reaches the other browser intact", async ({ browser }) => {
    const { a, b } = await noteWithOpenEditor(browser, "a😀b");
    const editor = a.getByTestId("note-editor");
    await editor.fill("a😁b");
    await editor.press("Enter");
    await expect.poll(async () => (await notes(b))[0]?.text).toBe("a😁b");
  });
});
