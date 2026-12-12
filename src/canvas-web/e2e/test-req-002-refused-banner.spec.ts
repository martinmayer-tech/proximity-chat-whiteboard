import { expect, test } from "./boards.ts";

function boardId(): string {
  return `e2e-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

// The e2e sync server allows http://127.0.0.1:5173 and :4173 only (playwright.config.ts).
// The same dev server at localhost sends another Origin, so the server refuses it.
const REFUSED_PAGE = "http://localhost:5173";

test.describe("req-002-refused-banner: a refused page says why", () => {
  test("AC-1 and NFR-001: a refused origin shows the refusal banner within 2 seconds and keeps it", async ({ page }) => {
    await page.goto(`${REFUSED_PAGE}/#${boardId()}`);
    await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });
    const opened = Date.now();

    const banner = page.getByRole("alert").filter({ hasText: "does not accept pages from" });
    await expect(banner).toBeVisible({ timeout: 2_000 });
    expect(Date.now() - opened).toBeLessThan(2_000);
    await expect(banner).toHaveAttribute("data-testid", "connection-banner");
    await expect(banner).toHaveAttribute("data-kind", "refused");
    await expect(banner).toHaveText(
      "The sync server does not accept pages from http://localhost:5173. Changes stay on this device only.",
    );

    await page.waitForTimeout(3_000);
    await expect(banner).toBeVisible();
  });

  test("AC-2: an accepted origin shows no banner once connected", async ({ page }) => {
    await page.goto(`/#${boardId()}`);
    await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  });
});
