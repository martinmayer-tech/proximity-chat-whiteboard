import { test } from "@playwright/test";
import type { Page } from "@playwright/test";

type Hook = { peers: () => Promise<Array<{ bytesReceived: number; audioEnergy: number }>>; levels: () => { total: number } };
const hook = (p: Page) => p.evaluate(async () => {
  const v = (window as unknown as { __voice: Hook }).__voice;
  const ctx = (globalThis as unknown as { AudioContext: typeof AudioContext }).AudioContext;
  return JSON.stringify({ peers: await v.peers(), levels: v.levels(), ctx: typeof ctx });
});

test("diag: Firefox levels and teardown", async ({ browser }) => {
  const id = `diag-${Date.now()}`;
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
  await b.waitForTimeout(3000);
  console.log("DIAG b", await hook(b));
  console.log("DIAG audiocontext", await b.evaluate(async () => {
    const c = new AudioContext();
    await c.resume().catch(() => undefined);
    await new Promise((r) => setTimeout(r, 500));
    return `${c.state} ${c.currentTime} ${c.sampleRate}`;
  }));
  const t0 = Date.now();
  await a.context().close();
  for (let i = 0; i < 40; i++) {
    const n = JSON.parse(await hook(b)).peers.length;
    if (n === 0) { console.log("DIAG dropped after ms", Date.now() - t0); return; }
    await b.waitForTimeout(250);
  }
  console.log("DIAG not dropped after 10s");
});
