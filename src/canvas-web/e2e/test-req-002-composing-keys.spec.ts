import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

function boardId(): string {
  return `e2e-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

async function openEditor(browser: Browser): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${boardId()}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });
  await page.getByTestId("board-canvas").dblclick({ position: { x: 300, y: 200 } });
  await expect(page.getByTestId("note-editor")).toBeFocused();
  return page;
}

/** Starts an input method composition, then presses a key as Chromium does mid-composition. */
async function composeThenPress(page: Page, key: "Enter" | "Escape"): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.imeSetComposition", { text: "にほん", selectionStart: 3, selectionEnd: 3 });
  await cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", key, code: key, windowsVirtualKeyCode: 229 });
  await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key, code: key, windowsVirtualKeyCode: 229 });
}

test.describe("req-002-composing-keys: editor keys wait for a composition to end", () => {
  test("AC-1: a composing Enter leaves the editor open", async ({ browser }) => {
    const page = await openEditor(browser);
    await composeThenPress(page, "Enter");
    await page.waitForTimeout(200);
    await expect(page.getByTestId("note-editor")).toBeVisible();
  });

  test("AC-2: a composing Escape leaves the editor open", async ({ browser }) => {
    const page = await openEditor(browser);
    await composeThenPress(page, "Escape");
    await page.waitForTimeout(200);
    await expect(page.getByTestId("note-editor")).toBeVisible();
  });
});
