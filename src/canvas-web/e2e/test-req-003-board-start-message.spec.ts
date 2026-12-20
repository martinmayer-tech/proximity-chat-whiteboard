import type { Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

function boardId(): string {
  return `e2e-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

/** Makes canvas context requests return null: every type, or WebGL types only. */
async function blockContexts(page: Page, which: "all" | "webgl"): Promise<void> {
  await page.addInitScript((mode) => {
    const descriptor = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, "getContext");
    const original = descriptor?.value as (this: HTMLCanvasElement, ...args: unknown[]) => RenderingContext | null;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (mode === "all" || type.includes("webgl")) return null;
      return original.call(this, type, ...rest);
    } as typeof HTMLCanvasElement.prototype.getContext;
  }, which);
}

test.describe("req-003-board-start-message: a board that can't draw says so", () => {
  test("AC-1 and NFR-002: with no canvas context, the page asks to close board tabs and reload", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await blockContexts(page, "all");

    await page.goto(`/#${boardId()}`);

    const message = page.getByTestId("board-error");
    await expect(message).toBeVisible({ timeout: 12_000 });
    await expect(message).toHaveAttribute("role", "alert");
    await expect(message).toHaveText("The board can't start its drawing surface. Close other board tabs, then reload the page.");
    expect(errors).toEqual([]);
  });

  test("AC-2: with WebGL blocked, the board draws in 2D and takes a note", async ({ page }) => {
    await blockContexts(page, "webgl");
    await page.goto(`/#${boardId()}`);
    await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });

    await page.getByTestId("board-canvas").dblclick({ position: { x: 300, y: 200 } });
    const editor = page.getByTestId("note-editor");
    await editor.fill("drawn in 2D");
    await editor.press("Enter");

    await expect(page.getByTestId("empty-hint")).toBeHidden();
    await expect(page.getByTestId("board-error")).toBeHidden();
  });

  test("AC-3: a lost WebGL context shows the stop message until it returns", async ({ page }) => {
    await page.goto(`/#${boardId()}`);
    await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });

    // A lost context returns no extensions, so the test keeps the first one on window.
    type Holder = { loseContextExtension?: WEBGL_lose_context | null };
    const lose = (action: "loseContext" | "restoreContext") =>
      page.evaluate((call) => {
        const holder = window as unknown as Holder;
        if (!holder.loseContextExtension) {
          const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="board-canvas"]');
          const gl = canvas?.getContext("webgl2") ?? canvas?.getContext("webgl");
          holder.loseContextExtension = gl?.getExtension("WEBGL_lose_context");
        }
        if (!holder.loseContextExtension) throw new Error("no WEBGL_lose_context");
        holder.loseContextExtension[call]();
      }, action);

    await lose("loseContext");
    const message = page.getByTestId("board-error");
    await expect(message).toHaveText("The board's drawing surface stopped. Reload the page if the board stays blank.");

    await lose("restoreContext");
    await expect(message).toBeHidden();
  });
});
