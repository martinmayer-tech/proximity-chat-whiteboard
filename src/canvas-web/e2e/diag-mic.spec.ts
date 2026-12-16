import { test } from "@playwright/test";
import type { Browser, Page } from "@playwright/test";

type Hook = { peers: () => Promise<Array<{ connectionState: string }>> };
const peers = (p: Page) => p.evaluate(async () => (window as unknown as { __voice?: Hook }).__voice?.peers() ?? []);

async function pair(browser: Browser): Promise<[Page, Page]> {
  const id = `diag-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const open = async () => {
    const page = await (await browser.newContext()).newPage();
    await page.goto(`/#${id}`);
    await page.getByTestId("board-canvas").waitFor();
    await page.waitForTimeout(1500);
    return page;
  };
  const a = await open();
  const b = await open();
  await a.getByTestId("voice-join").click();
  await b.getByTestId("voice-join").click();
  for (let i = 0; i < 40 && (await peers(b)).length !== 1; i++) await b.waitForTimeout(100);
  return [a, b];
}

async function dropTime(b: Page): Promise<string> {
  const t0 = Date.now();
  let states = "";
  for (let i = 0; i < 100; i++) {
    const list = await peers(b);
    states = list.map((p) => p.connectionState).join(",");
    if (list.length === 0) return `dropped ${Date.now() - t0} ms`;
    await b.waitForTimeout(100);
  }
  return `kept after 10 s, state ${states}`;
}

for (const way of ["context.close", "page.close", "page.close runBeforeUnload"]) {
  test(`diag: ${way}`, async ({ browser }) => {
    test.setTimeout(90_000);
    for (let n = 0; n < 3; n++) {
      const [a, b] = await pair(browser);
      if (way === "context.close") await a.context().close();
      else if (way === "page.close") await a.close();
      else await a.close({ runBeforeUnload: true });
      console.log("DIAG", way, n, await dropTime(b));
      await b.context().close();
    }
  });
}
