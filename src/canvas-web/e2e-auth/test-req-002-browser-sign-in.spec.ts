import type { Page } from "@playwright/test";
import { expect, test } from "../e2e/boards.ts";

async function signIn(page: Page): Promise<void> {
  await page.getByTestId("sign-in").click();
  await page.locator("#username").fill(process.env.E2E_USERNAME ?? "");
  await page.locator("#password").fill(process.env.E2E_PASSWORD ?? "");
  await page.locator("#kc-login").click();
}

test.describe("req-002-browser-sign-in: sign-in through Keycloak", () => {
  test("AC-1: a person signs in and returns to the same board with their name", async ({ page }) => {
    await page.goto("/#team-a");
    await expect(page.getByTestId("sign-in")).toBeVisible();
    await expect(page.getByTestId("board-canvas")).toHaveCount(0);

    await signIn(page);
    await expect(page.getByTestId("user-name")).toHaveText("Ada Tester");
    await expect(page).toHaveURL(/#team-a$/);
    await expect(page.getByTestId("board-canvas")).toBeVisible();
    await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  });

  test("AC-2: sign-out returns the page to the signed-out state", async ({ page }) => {
    await page.goto("/#team-b");
    await signIn(page);
    await expect(page.getByTestId("user-name")).toBeVisible();

    await page.getByTestId("sign-out").click();
    await expect(page.getByTestId("sign-in")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("board-canvas")).toHaveCount(0);
  });
});
