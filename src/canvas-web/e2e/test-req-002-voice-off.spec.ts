import { expect, test } from "./boards.ts";
import { boardId, openBuiltBoard } from "./built-page.ts";

// This suite runs with sign-in off, so no page here can join voice (ADR-0103).
test.describe("req-002-board-voice: a page without sign-in says why voice is off", () => {
  test("AC-3: the dev server page shows the sentence and no button", async ({ page }) => {
    await page.goto(`/#${boardId()}`);
    await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Voice needs sign-in")).toBeVisible();
    await expect(page.getByTestId("voice-join")).toHaveCount(0);
  });

  test("AC-3: the built page shows it too, with no policy violation", async ({ browser }) => {
    const { page, violations } = await openBuiltBoard(browser, boardId());
    await expect(page.getByText("Voice needs sign-in")).toBeVisible();
    await expect(page.getByTestId("voice-join")).toHaveCount(0);
    expect(violations).toEqual([]);
  });
});
