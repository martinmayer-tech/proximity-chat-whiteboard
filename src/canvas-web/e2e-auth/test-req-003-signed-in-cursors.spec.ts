import type { Browser, Page } from "@playwright/test";
import { expect, test } from "../e2e/boards.ts";

type RemoteCursor = { name: string; colour: string; x: number; y: number };
type BoardHook = { remoteCursors: () => RemoteCursor[] };

async function signedInPage(browser: Browser, board: string, username: string, password: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${board}`);
  await page.getByTestId("sign-in").click();
  await page.locator("#username").fill(username);
  await page.locator("#password").fill(password);
  await page.locator("#kc-login").click();
  await expect(page.getByTestId("board-canvas")).toBeVisible();
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

function cursors(page: Page): Promise<RemoteCursor[]> {
  return page.evaluate(() => (window as unknown as { __board?: BoardHook }).__board?.remoteCursors() ?? []);
}

test("req-003-live-cursors AC-1: two signed-in people see each other's names", async ({ browser }) => {
  const board = `cursors-${Date.now().toString(36)}`;
  // Users 2 and 3 serve this test alone. Keycloak's brute-force guard can refuse one account
  // that signs in from two workers at once.
  const alan = await signedInPage(browser, board, process.env.E2E_USERNAME_3 ?? "", process.env.E2E_PASSWORD_3 ?? "");
  const grace = await signedInPage(browser, board, process.env.E2E_USERNAME_2 ?? "", process.env.E2E_PASSWORD_2 ?? "");

  await alan.mouse.move(250, 250);
  await grace.mouse.move(400, 300);

  await expect.poll(() => cursors(grace), { timeout: 1000 }).toEqual([expect.objectContaining({ name: "Alan Tester", x: 250, y: 250 })]);
  await expect.poll(() => cursors(alan), { timeout: 1000 }).toEqual([expect.objectContaining({ name: "Grace Tester", x: 400, y: 300 })]);
  const [toGrace] = await cursors(grace);
  const [toAlan] = await cursors(alan);
  expect(toGrace?.colour).toMatch(/^#[0-9a-f]{6}$/);
  expect(toAlan?.colour).toMatch(/^#[0-9a-f]{6}$/);
});
