// REGRESSION-CANDIDATE: covers live note sync across two browsers, tagged for human review
import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type BoardNote = { id: string; x: number; y: number; text: string };

// The page exposes this hook on window.__board for tests (see src/App.tsx).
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

async function addNote(page: Page, x: number, y: number, text: string): Promise<void> {
  await page.getByTestId("board-canvas").dblclick({ position: { x, y } });
  const editor = page.getByTestId("note-editor");
  await expect(editor).toBeVisible();
  await editor.fill(text);
  await editor.press("Enter");
  await expect(editor).toBeHidden();
}

test.describe("req-004-live-notes: notes sync across browsers", () => {
  test("AC-1: a note added in one browser shows in the other", async ({ browser }) => {
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);

    await addNote(a, 300, 200, "hello");

    await expect.poll(async () => (await notes(b)).map((n) => n.text)).toEqual(["hello"]);
  });

  test("AC-2: a note dragged in one browser moves in the other", async ({ browser }) => {
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);
    await addNote(a, 300, 200, "drag me");
    await expect.poll(async () => (await notes(b)).length).toBe(1);
    const before = (await notes(b))[0]!;

    await a.mouse.move(320, 220);
    await a.mouse.down();
    await a.mouse.move(370, 220, { steps: 5 });
    await a.mouse.move(420, 220, { steps: 5 });
    await a.mouse.up();

    await expect.poll(async () => (await notes(b))[0]?.x).toBe(before.x + 100);
  });

  test("AC-3: an empty board shows the first-run hint", async ({ browser }) => {
    const page = await openBoard(browser, boardId());
    await expect(page.getByTestId("empty-hint")).toHaveText("Double-click to add a note");
  });

  test("NFR-001: 20 edits reach the second browser within 500 ms at p95", async ({ browser }) => {
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);
    await addNote(a, 300, 200, "start");
    await expect.poll(async () => (await notes(b)).length).toBe(1);
    const noteId = (await notes(b))[0]!.id;

    const timings: number[] = [];
    for (let i = 0; i < 20; i++) {
      const text = `edit ${i}`;
      const started = Date.now();
      await a.evaluate(([nid, t]) => (window as unknown as { __board?: BoardHook }).__board?.setNoteText(nid, t), [noteId, text] as const);
      await b.waitForFunction((t) => (window as unknown as { __board?: BoardHook }).__board?.listNotes()[0]?.text === t, text, { polling: 10 });
      timings.push(Date.now() - started);
    }
    timings.sort((x, y) => x - y);
    const p95 = timings[Math.ceil(timings.length * 0.95) - 1]!;
    console.log(`sync p95 ${p95} ms, timings ${timings.join(",")}`);
    expect(p95).toBeLessThan(500);
  });
});
