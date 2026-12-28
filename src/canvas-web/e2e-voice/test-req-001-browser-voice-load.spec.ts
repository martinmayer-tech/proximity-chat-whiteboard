import type { Page } from "@playwright/test";
import { expect, joinVoice, open, peerId, stats, test, type Stats } from "./people.ts";

// Browser voice load (0000073 REQ-001, ADR-0071): 8 real pages in one voice group.
const NAMES = ["Ada", "Bo", "Cy", "Dee", "Ed", "Flo", "Gus", "Hal"];
const SETUP_MS = 60_000;
const HOLD_MS = 20_000;
const SAMPLE_MS = 2000;
/** The screen row the test uses, clear of the voice bar and the account bar. */
const ROW = 300;

const all = (pages: Page[]): Promise<Stats[][]> => Promise.all(pages.map(stats));

/** True when each page receives one stream from every other page. */
const settled = (received: Stats[][], ids: (string | undefined)[]): boolean =>
  received.every((own, i) => {
    const others = ids.filter((id) => id !== ids[i]);
    return own.length === others.length && others.every((id) => own.some((entry) => entry.peerId === id && entry.bytesReceived > 0));
  });

test("req-001-browser-voice-load AC-1: each of 8 pages hears the 7 others for 20 seconds", async ({ browser, board }) => {
  test.setTimeout(150_000);
  const pages: Page[] = [];
  for (const name of NAMES) pages.push(await open(browser, board, name));
  for (const [i, page] of pages.entries()) await page.mouse.move(200 + i * 60, ROW);
  for (const page of pages) await joinVoice(page);
  const ids = await Promise.all(pages.map(peerId));
  expect(new Set(ids).size).toBe(NAMES.length);

  await expect
    .poll(async () => settled(await all(pages), ids), { timeout: SETUP_MS, intervals: [500] })
    .toBe(true)
    .catch(async (cause: unknown) => {
      const shape = (await all(pages)).map((own) => `${own.length}/${own.filter(({ bytesReceived }) => bytesReceived > 0).length}`);
      throw new Error(`voices never settled: ${shape.join(" ")}`, { cause });
    });

  let last = await all(pages);
  for (let waited = 0; waited < HOLD_MS; waited += SAMPLE_MS) {
    await pages[0]!.waitForTimeout(SAMPLE_MS);
    const now = await all(pages);
    expect(settled(now, ids)).toBe(true);
    // Every voice brought more audio in each sample, so no stream stopped for long.
    for (const [i, own] of last.entries()) {
      for (const { peerId: from, bytesReceived } of own) {
        expect(now[i]!.find((entry) => entry.peerId === from)!.bytesReceived).toBeGreaterThan(bytesReceived);
      }
    }
    last = now;
  }
});
