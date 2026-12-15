import type { BrowserContext, Page } from "@playwright/test";
import { expect } from "../e2e/boards.ts";

/** One test user from global setup. Each test file signs in with its own users, so workers never share an account. */
export function user(n: number): { username: string; password: string } {
  const suffix = n === 1 ? "" : `_${n}`;
  return { username: process.env[`E2E_USERNAME${suffix}`] ?? "", password: process.env[`E2E_PASSWORD${suffix}`] ?? "" };
}

/** Opens the board in a new page of the context and signs in, or reuses the context's Keycloak session. */
export async function signedInPage(context: BrowserContext, board: string, who: { username: string; password: string }): Promise<Page> {
  const page = await context.newPage();
  await page.goto(`/#${board}`);
  await page.getByTestId("sign-in").click();
  const form = page.locator("#username");
  const canvas = page.getByTestId("board-canvas");
  await expect(form.or(canvas)).toBeVisible();
  if (await form.isVisible()) {
    await form.fill(who.username);
    await page.locator("#password").fill(who.password);
    await page.locator("#kc-login").click();
  }
  await expect(canvas).toBeVisible();
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

export function boardId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}
