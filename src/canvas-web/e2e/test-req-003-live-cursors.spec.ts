import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type RemoteCursor = { name: string; colour: string; x: number; y: number };
type BoardHook = { remoteCursors: () => RemoteCursor[]; camera: () => { x: number; y: number; zoom: number } };

function boardId(): string {
  return `cursors-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

async function openBoard(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${id}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible();
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

function cursors(page: Page): Promise<RemoteCursor[]> {
  return page.evaluate(() => (window as unknown as { __board?: BoardHook }).__board?.remoteCursors() ?? []);
}

test.describe("req-003-live-cursors: named cursors across browsers", () => {
  test("AC-1: a peer sees a named, coloured cursor at the same world point", async ({ browser }) => {
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);

    await a.mouse.move(300, 200);
    await a.mouse.move(340, 260, { steps: 4 });

    await expect.poll(() => cursors(b), { timeout: 1000 }).toEqual([
      expect.objectContaining({ name: "Anonymous", x: 340, y: 260 }),
    ]);
    const [cursor] = await cursors(b);
    expect(cursor?.colour).toMatch(/^#[0-9a-f]{6}$/);
    const element = b.getByTestId("remote-cursor");
    await expect(element).toHaveCount(1);
    await expect(element).toHaveText("Anonymous");
    const box = await element.boundingBox();
    expect(Math.round(box?.x ?? -1)).toBe(340);
    expect(Math.round(box?.y ?? -1)).toBe(260);
  });

  test("AC-2: the cursor goes when the pointer leaves and when the peer closes the page", async ({ browser }) => {
    const id = boardId();
    const a = await openBoard(browser, id);
    const b = await openBoard(browser, id);
    await a.mouse.move(200, 200);
    await expect.poll(async () => (await cursors(b)).length, { timeout: 1000 }).toBe(1);

    await a.getByTestId("board-canvas").dispatchEvent("pointerleave");
    await expect.poll(async () => (await cursors(b)).length, { timeout: 1000 }).toBe(0);
    await expect(b.getByTestId("remote-cursor")).toHaveCount(0);

    await a.mouse.move(220, 220);
    await expect.poll(async () => (await cursors(b)).length, { timeout: 1000 }).toBe(1);
    await a.context().close();
    await expect.poll(async () => (await cursors(b)).length, { timeout: 1000 }).toBe(0);
  });

  test("a person never sees their own cursor", async ({ browser }) => {
    const a = await openBoard(browser, boardId());
    await a.mouse.move(200, 200);
    await a.waitForTimeout(200);
    expect(await cursors(a)).toEqual([]);
  });
});
