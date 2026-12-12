import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type BoardNote = { id: string; text: string };

// The dev server page exposes this hook on window.__board for tests (see src/App.tsx).
type BoardHook = { listNotes: () => BoardNote[] };

function boardId(): string {
  return `e2e-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

async function openBoard(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${id}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

function noteCount(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { __board?: BoardHook }).__board?.listNotes().length ?? -1);
}

/** Adds a note with its top-left corner at screen (300, 200), at the starting camera. */
async function addNote(page: Page, text: string): Promise<void> {
  await page.getByTestId("board-canvas").dblclick({ position: { x: 300, y: 200 } });
  const editor = page.getByTestId("note-editor");
  await expect(editor).toBeVisible();
  await editor.fill(text);
  await editor.press("Enter");
  await expect(editor).toBeHidden();
}

/** Presses the note that `addNote` placed, which selects it. */
async function selectNote(page: Page): Promise<void> {
  await page.getByTestId("board-canvas").click({ position: { x: 350, y: 250 } });
  await expect(page.getByTestId("note-selection")).toBeVisible();
}

test.describe("req-003-delete-in-browser: people delete notes on the board", () => {
  test("AC-1 and NFR-001: a Delete key deletion reaches the other browser within 500 ms at p95", async ({ browser }) => {
    test.setTimeout(90_000);
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);

    const timings: number[] = [];
    for (let i = 0; i < 10; i++) {
      await addNote(a, `note ${i}`);
      await expect.poll(() => noteCount(b)).toBe(1);
      await selectNote(a);

      const started = Date.now();
      await a.keyboard.press(i % 2 === 0 ? "Delete" : "Backspace");
      await b.waitForFunction(
        () => (window as unknown as { __board?: BoardHook }).__board?.listNotes().length === 0,
        undefined,
        { polling: 10 },
      );
      timings.push(Date.now() - started);
      expect(await noteCount(a)).toBe(0);
      await expect(a.getByTestId("note-selection")).toBeHidden();
    }
    timings.sort((x, y) => x - y);
    const p95 = timings[Math.ceil(timings.length * 0.95) - 1]!;
    console.log(`delete sync p95 ${p95} ms, timings ${timings.join(",")}`);
    expect(p95).toBeLessThan(500);
  });

  test("AC-2: the Delete note button deletes the selected note", async ({ browser }) => {
    const page = await openBoard(browser, boardId());
    await addNote(page, "button");
    await selectNote(page);

    await page.getByRole("button", { name: "Delete note" }).click();

    await expect.poll(() => noteCount(page)).toBe(0);
    await expect(page.getByTestId("note-selection")).toBeHidden();
    await expect(page.getByTestId("empty-hint")).toBeVisible();
  });

  test("AC-3: Escape or a press on empty board clears the selection, and Backspace then does nothing", async ({ browser }) => {
    const page = await openBoard(browser, boardId());
    await addNote(page, "stays");

    await selectNote(page);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("note-selection")).toBeHidden();
    await page.keyboard.press("Backspace");

    await selectNote(page);
    await page.getByTestId("board-canvas").click({ position: { x: 700, y: 450 } });
    await expect(page.getByTestId("note-selection")).toBeHidden();
    await page.keyboard.press("Backspace");

    expect(await noteCount(page)).toBe(1);
  });

  test("AC-3: Backspace inside the note editor edits text and keeps the note", async ({ browser }) => {
    const page = await openBoard(browser, boardId());
    await addNote(page, "abc");
    await selectNote(page);

    await page.getByTestId("board-canvas").dblclick({ position: { x: 350, y: 250 } });
    const editor = page.getByTestId("note-editor");
    await expect(editor).toBeVisible();
    await expect(page.getByTestId("note-selection")).toBeHidden();
    await editor.press("End");
    await editor.press("Backspace");
    await editor.press("Enter");

    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __board?: BoardHook }).__board?.listNotes()[0]?.text))
      .toBe("ab");
  });
});
