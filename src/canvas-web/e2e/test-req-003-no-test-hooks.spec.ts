import { expect, test } from "./boards.ts";
import { boardId, openBuiltBoard } from "./built-page.ts";

/** Which test hooks the page has set on window. The voice hook needs a chat, so e2e-voice checks it on both pages. */
function hooks(): { board: boolean; voice: boolean } {
  const page = window as unknown as Record<string, unknown>;
  return { board: "__board" in page, voice: "__voice" in page };
}

test.describe("req-003-no-test-hooks: test hooks exist on the dev server only", () => {
  test("AC-2: the built page sets no hook", async ({ browser }) => {
    const { page } = await openBuiltBoard(browser, boardId());
    await expect(page.getByTestId("empty-hint")).toBeVisible();

    expect(await page.evaluate(hooks)).toEqual({ board: false, voice: false });
  });

  test("AC-3: the dev server page sets the board hook", async ({ page }) => {
    await page.goto(`/#${boardId()}`);
    await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });

    await expect.poll(() => page.evaluate(hooks)).toEqual({ board: true, voice: false });
  });
});
