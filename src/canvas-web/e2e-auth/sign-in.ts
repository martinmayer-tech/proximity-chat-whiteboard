import type { BrowserContext, Page } from "@playwright/test";
import { expect } from "../e2e/boards.ts";

/** One test user from global setup. Each test file signs in with its own users, so workers never share an account. */
export function user(n: number): { username: string; password: string } {
  const suffix = n === 1 ? "" : `_${n}`;
  return { username: process.env[`E2E_USERNAME${suffix}`] ?? "", password: process.env[`E2E_PASSWORD${suffix}`] ?? "" };
}

/** Opens a board name or an invite link in a new page of the context, and signs in or reuses the Keycloak session. */
export async function signedInPage(context: BrowserContext, address: string, who: { username: string; password: string }): Promise<Page> {
  const page = await signIn(context, address, who);
  await expect(page.getByTestId("board-canvas")).toBeVisible();
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

/** Signs in without a check of what the page shows next. */
export async function signIn(context: BrowserContext, address: string, who: { username: string; password: string }): Promise<Page> {
  const page = await context.newPage();
  await page.goto(address.startsWith("http") ? address : `/#${address}`);
  await page.getByTestId("sign-in").click();
  const form = page.locator("#username");
  await expect(form.or(page.getByTestId("account-bar"))).toBeVisible();
  if (await form.isVisible()) {
    await form.fill(who.username);
    await page.locator("#password").fill(who.password);
    await page.locator("#kc-login").click();
  }
  await expect(page.getByTestId("account-bar")).toBeVisible();
  return page;
}

/** Creates an invite link on the owner's page (ADR-0093). */
export async function inviteFrom(owner: Page): Promise<string> {
  await owner.getByTestId("members-toggle").click();
  const panel = owner.getByTestId("members-panel");
  await panel.getByRole("button", { name: "Create invite link" }).click();
  const link = await panel.getByTestId("invite-link").locator("code").textContent();
  await owner.getByTestId("members-toggle").click();
  return link ?? "";
}

export function boardId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}
