import { test as base, expect, type Browser, type BrowserContext, type Page } from "@playwright/test";
import type { Chat, EarLevels } from "../src/index.ts";
import { startStack, type Stack } from "./stack.ts";

declare global {
  interface Window {
    /** The sample page sets it in a build with VITE_DEBUG. */
    chat: Chat;
  }
}

/** The warnings and errors of the pages of one test. */
const pageLog: string[] = [];

function record(context: BrowserContext): void {
  const add = (line: string): void => void pageLog.push(`${new Date().toISOString()} ${line}`);
  context.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") add(`${message.type()}: ${message.text()}`);
  });
  context.on("weberror", (error) => add(`uncaught: ${String(error.error())}`));
}

export const test = base.extend<{ space: string; diagnosis: void }, { stack: Stack }>({
  stack: [
    // Playwright reads the fixtures from this pattern, so it stays empty.
    // eslint-disable-next-line no-empty-pattern
    async ({}, provide) => {
      const stack = await startStack();
      await provide(stack);
      await stack.stop();
    },
    { scope: "worker", timeout: 60_000 },
  ],
  // eslint-disable-next-line no-empty-pattern
  space: async ({}, provide) => {
    await provide(`e2e-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`);
  },
  // A failure in another engine often happens in CI alone, so the report must hold what both sides said.
  diagnosis: [
    async ({ stack, context }, provide, info) => {
      pageLog.length = 0;
      record(context);
      await provide();
      if (info.status !== info.expectedStatus) console.log(["--- pages", ...pageLog, stack.output()].join("\n"));
    },
    { auto: true },
  ],
});

export { expect };

/** Fills the form of the sample page with a fresh token, and joins. */
export async function enter(page: Page, stack: Stack, space: string, name: string): Promise<void> {
  await page.getByLabel("Service").fill(stack.service);
  await page.getByLabel("Space", { exact: true }).fill(space);
  await page.getByLabel("Access token").fill(await stack.token(name.toLowerCase(), name));
  await page.getByRole("button", { name: "Join the space" }).click();
  await expect(page.getByRole("status")).toHaveText("In the space");
}

/** Opens the sample page in a browser profile of its own, and joins as this person. */
export async function visit(browser: Browser, stack: Stack, space: string, name: string): Promise<Page> {
  const context = await browser.newContext();
  record(context);
  const page = await context.newPage();
  // Every page of one browser shares the fake microphone. Echo cancellation would remove each voice as an echo of the own one.
  await page.addInitScript(() => {
    const open = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = () => open({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  });
  await page.goto(stack.page);
  await enter(page, stack, space, name);
  return page;
}

/** Clicks the floor at a point of the plan. */
export async function walk(page: Page, x: number, y: number): Promise<void> {
  const floor = page.getByRole("img", { name: "Floor plan" });
  const box = (await floor.boundingBox())!;
  await floor.click({ position: { x: (x / 2000) * box.width, y: (y / 1200) * box.height } });
}

export async function talk(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Talk" }).click();
  await expect(page.getByRole("button", { name: "Leave voice" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.chat.voice.status), { timeout: 15_000 }).toBe("on");
}

/** The mean output level over a window, in dB. */
export async function levels(page: Page, ms = 1000): Promise<EarLevels> {
  return page.evaluate(async (windowMs) => {
    const sum = { left: 0, right: 0, total: 0 };
    let count = 0;
    const until = performance.now() + windowMs;
    while (performance.now() < until) {
      const now = window.chat.debug!.levels();
      for (const key of ["left", "right", "total"] as const) sum[key] += 10 ** (now[key] / 10);
      count++;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    const mean = (power: number) => 10 * Math.log10(power / count);
    return { left: mean(sum.left), right: mean(sum.right), total: mean(sum.total) };
  }, ms);
}

/** Anything over this is a voice, and anything under it counts as silence. */
export const AUDIBLE_DB = -70;

export async function expectAudible(page: Page, audible: boolean): Promise<void> {
  await expect.poll(async () => (await levels(page)).total > AUDIBLE_DB, { timeout: 20_000 }).toBe(audible);
}
