import type { Page } from "@playwright/test";
import { expect, test as base } from "../e2e/boards.ts";
import { clearPageLog, pageLog, recordPages } from "../e2e-voice/page-log.ts";
import { CONTROL_PORT } from "./ports.ts";

export { expect };

type Hooks = {
  __voice?: {
    status: () => string;
    peerId: () => string | undefined;
    people: () => { peerId: string; name: string }[];
    stats: () => Promise<{ peerId: string; bytesReceived: number }[]>;
  };
};

const control = async (path: string): Promise<string> => (await fetch(`http://127.0.0.1:${CONTROL_PORT}${path}`)).text();

/** The `test` of each spec with voice. It gives LiveKit the network of the engine, and prints every side after a failure. */
export const test = base.extend<{ voiceNetwork: void }>({
  voiceNetwork: [
    async ({ browser, browserName }, provide, info) => {
      expect(await control(`/serve?browser=${browserName}`)).toBe("ok");
      clearPageLog();
      browser.contexts().forEach(recordPages);
      browser.on("context", recordPages);
      await provide();
      browser.off("context", recordPages);
      if (info.status !== info.expectedStatus) console.log(`${pageLog()}\n${await control("/output")}`);
    },
    { auto: true },
  ],
});

export const session = (page: Page) =>
  page.evaluate(() => ({ id: (window as unknown as Hooks).__voice?.peerId(), status: (window as unknown as Hooks).__voice?.status() }));
export const people = (page: Page) => page.evaluate(() => (window as unknown as Hooks).__voice?.people().map(({ name }) => name).sort() ?? []);
export const stats = (page: Page) => page.evaluate(() => (window as unknown as Hooks).__voice?.stats() ?? Promise.resolve([]));

/** The peers whose audio arrives, in order. */
export async function hearing(page: Page): Promise<string[]> {
  return (await stats(page)).filter(({ bytesReceived }) => bytesReceived > 0).map(({ peerId }) => peerId).sort();
}

export async function joinVoice(page: Page): Promise<void> {
  await page.getByTestId("voice-join").click();
  await expect(page.getByTestId("voice-leave")).toBeVisible({ timeout: 10_000 });
}
