import type { Browser, Page } from "@playwright/test";
import { expect } from "./boards.ts";

/** `vite preview` serves the production build here (see playwright.config.ts). */
export const BUILT_URL = "http://127.0.0.1:4173";

export function boardId(): string {
  return `e2e-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

/** A built page and the policy violations it has reported so far. */
export interface BuiltPage {
  page: Page;
  violations: string[];
}

/** Records each policy violation that the page reports from now on. */
export async function watchPolicy(page: Page): Promise<string[]> {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("Content Security Policy")) violations.push(message.text());
  });
  await page.exposeFunction("reportViolation", (text: string) => violations.push(text));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      const report = (window as unknown as { reportViolation: (text: string) => void }).reportViolation;
      report(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });
  return violations;
}

/** Opens a board on the built page and records each policy violation it reports. */
export async function openBuiltBoard(browser: Browser, id: string): Promise<BuiltPage> {
  const page = await (await browser.newContext()).newPage();
  const violations = await watchPolicy(page);
  await page.goto(`${BUILT_URL}/#${id}`);
  // A CI runner draws WebGL in software, so the first canvas can take a while.
  await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return { page, violations };
}
