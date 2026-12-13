import type { Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type BoardNote = { id: string; x: number; y: number; w: number; h: number };
type Camera = { x: number; y: number; zoom: number };
// The dev server page exposes this hook on window.__board for tests (see src/App.tsx).
type BoardHook = { listNotes: () => BoardNote[]; camera: () => Camera };

const board = (page: Page) =>
  page.evaluate(() => {
    const hook = (window as unknown as { __board: BoardHook }).__board;
    return { notes: hook.listNotes(), camera: hook.camera() };
  });

test.describe("req-002-zoomed-out-drag: a press on a small note drags it", () => {
  test("AC-1: at zoom 0.1 a drag from the note centre moves the note, and the board keeps it", async ({ page }) => {
    await page.goto(`/#e2e-zoom-${Date.now().toString(36)}`);
    const canvas = page.getByTestId("board-canvas");
    await expect(canvas).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });

    await canvas.dblclick({ position: { x: 300, y: 300 } });
    const editor = page.getByTestId("note-editor");
    await editor.fill("keep me");
    await editor.press("Enter");
    await expect(editor).toBeHidden();

    await page.mouse.move(300, 300);
    for (let i = 0; i < 30; i++) await page.mouse.wheel(0, 300);
    await expect.poll(async () => (await board(page)).camera.zoom).toBe(0.1);

    const { notes, camera } = await board(page);
    const note = notes[0]!;
    const box = await canvas.boundingBox();
    const cx = box!.x + (note.x + note.w / 2 - camera.x) * camera.zoom;
    const cy = box!.y + (note.y + note.h / 2 - camera.y) * camera.zoom;

    await page.mouse.click(cx, cy);
    await expect(page.getByTestId("note-selection")).toBeVisible();
    const atCentre = await page.evaluate(([x, y]) => (document.elementFromPoint(x!, y!) as HTMLElement | null)?.dataset["testid"] ?? null, [cx, cy]);
    expect(atCentre).not.toBe("note-delete");

    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 40, cy + 40, { steps: 4 });
    await page.mouse.up();

    await expect.poll(async () => (await board(page)).notes.length).toBe(1);
    const moved = (await board(page)).notes[0]!;
    expect(moved.id).toBe(note.id);
    expect(moved.x).toBeGreaterThan(note.x);
    expect(moved.y).toBeGreaterThan(note.y);
  });
});
