import type { Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type BoardNote = { id: string; text: string; x: number; y: number; w: number; h: number };
type BoardHook = { listNotes: () => BoardNote[]; camera: () => { x: number; y: number; zoom: number } };
type Box = { x: number; y: number; width: number; height: number };

function boardId(): string {
  return `overflow-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function notes(page: Page): Promise<BoardNote[]> {
  return page.evaluate(() => (window as unknown as { __board?: BoardHook }).__board?.listNotes() ?? []);
}

/** Counts dark pixels, which only note text draws, in a page area. */
async function darkPixels(page: Page, box: Box): Promise<number> {
  const png = (await page.screenshot({ clip: box })).toString("base64");
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    if (!context) return -1;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    let dark = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if ((pixels[i] ?? 255) < 100 && (pixels[i + 1] ?? 255) < 100 && (pixels[i + 2] ?? 255) < 100) dark += 1;
    }
    return dark;
  }, png);
}

async function writeNote(page: Page, text: string): Promise<BoardNote> {
  await page.getByTestId("board-canvas").dblclick({ position: { x: 200, y: 150 } });
  const editor = page.getByTestId("note-editor");
  await editor.fill(text);
  await editor.press("Enter");
  await expect(editor).toBeHidden();
  await expect.poll(async () => (await notes(page))[0]?.text).toBe(text);
  await page.mouse.move(700, 500);
  await page.waitForTimeout(300);
  const [note] = await notes(page);
  if (!note) throw new Error("no note");
  return note;
}

test.describe("req-001-text-inside-note: long note text stays inside its note", () => {
  test("AC-1: no text shows below a note with long text", async ({ page }) => {
    await page.goto(`/#${boardId()}`);
    await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
    const note = await writeNote(page, "overflowing words ".repeat(80));
    const canvas = await page.getByTestId("board-canvas").boundingBox();
    if (!canvas) throw new Error("no canvas");
    const below = { x: canvas.x + note.x + 4, y: canvas.y + note.y + note.h + 6, width: note.w - 8, height: 60 };
    expect(await darkPixels(page, below)).toBe(0);
  });

  test("AC-2: short text still shows inside the note", async ({ page }) => {
    await page.goto(`/#${boardId()}`);
    await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
    const note = await writeNote(page, "short");
    const canvas = await page.getByTestId("board-canvas").boundingBox();
    if (!canvas) throw new Error("no canvas");
    const inside = { x: canvas.x + note.x, y: canvas.y + note.y, width: note.w, height: 40 };
    expect(await darkPixels(page, inside)).toBeGreaterThan(0);
  });
});
