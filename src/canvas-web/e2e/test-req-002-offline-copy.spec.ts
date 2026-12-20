import type { BrowserContext, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";

type BoardNote = { id: string; text: string };
type BoardHook = { listNotes: () => BoardNote[] };

const SYNC_SOCKET = /:1234\/?$/;

function boardId(): string {
  return `offline-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

/** Routes the sync socket so a test can cut it. While blocked, each new socket closes at once. */
async function controlSocket(context: BrowserContext): Promise<{ block: (on: boolean) => void }> {
  let blocked = false;
  await context.routeWebSocket(SYNC_SOCKET, (ws) => {
    if (blocked) void ws.close();
    else ws.connectToServer();
  });
  return { block: (on) => (blocked = on) };
}

function notes(page: Page): Promise<BoardNote[]> {
  return page.evaluate(() => (window as unknown as { __board?: BoardHook }).__board?.listNotes() ?? []);
}

/** Counts the stored updates of the board's offline copy in IndexedDB. */
function storedUpdates(page: Page, boardName: string): Promise<number> {
  return page.evaluate(
    (name) =>
      new Promise<number>((resolve) => {
        const open = indexedDB.open(name);
        open.onerror = () => resolve(0);
        open.onsuccess = () => {
          const db = open.result;
          if (!db.objectStoreNames.contains("updates")) return resolve(0);
          const count = db.transaction("updates").objectStore("updates").count();
          count.onsuccess = () => resolve(count.result);
          count.onerror = () => resolve(0);
        };
      }),
    boardName,
  );
}

async function addNote(page: Page, x: number, y: number, text: string): Promise<void> {
  await page.getByTestId("board-canvas").dblclick({ position: { x, y } });
  const editor = page.getByTestId("note-editor");
  await expect(editor).toBeVisible();
  await editor.fill(text);
  await editor.press("Enter");
  await expect(editor).toBeHidden();
}

test.describe("req-002-offline-copy: board copy in IndexedDB", () => {
  test("AC-1: notes show while the sync socket is blocked", async ({ browser }) => {
    const id = boardId();
    const context = await browser.newContext();
    const socket = await controlSocket(context);
    const page = await context.newPage();
    await page.goto(`/#${id}`);
    await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
    await addNote(page, 200, 200, "first");
    await addNote(page, 450, 300, "second");
    await expect.poll(() => storedUpdates(page, `board:${id}`)).toBeGreaterThan(0);

    socket.block(true);
    await page.reload();
    await expect(page.getByTestId("connection-banner")).toBeVisible();
    await expect.poll(async () => (await notes(page)).map((note) => note.text).sort()).toEqual(["first", "second"]);
    await context.close();
  });

  test("AC-2: a note added offline reaches another browser on reconnect", async ({ browser }) => {
    const id = boardId();
    const context = await browser.newContext();
    const socket = await controlSocket(context);
    socket.block(true);
    const page = await context.newPage();
    await page.goto(`/#${id}`);
    await expect(page.getByTestId("connection-banner")).toBeVisible();
    await addNote(page, 300, 250, "offline");

    socket.block(false);
    await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 15_000 });
    const other = await (await browser.newContext()).newPage();
    await other.goto(`/#${id}`);
    await expect.poll(async () => (await notes(other)).map((note) => note.text)).toEqual(["offline"]);
    await context.close();
    await other.context().close();
  });
});
