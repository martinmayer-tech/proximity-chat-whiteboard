import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";

/** The parts of Playwright that these checks use. */
interface Page {
  goto(url: string): Promise<unknown>;
  evaluate(expression: string): Promise<unknown>;
}
interface Playwright {
  chromium: { launch(options: { args: string[]; executablePath?: string }): Promise<{ newPage(): Promise<Page>; close(): Promise<void> }> };
}

// The SDK's package already holds the browser and the LiveKit client, so this one needs no copy of them.
const sdkRequire = createRequire(new URL("../../proximity-client/package.json", import.meta.url));

export interface Heard {
  bytes: number;
  energy: number;
}
export type Join = { room: string; identity: string } | { refused: string };

export interface Voices {
  join(peerId: string, url: string, token: string, speak: boolean): Promise<Join>;
  publishMore(peerId: string, count: number): Promise<number>;
  heldToken(peerId: string): Promise<string>;
  ended(peerId: string): Promise<string | null>;
  dataCount(peerId: string): Promise<number>;
  published(me: string, other: string): Promise<string[]>;
  allowOnly(peerId: string, listeners: string[]): Promise<void>;
  ask(me: string, other: string): Promise<number>;
  heard(me: string, other: string): Promise<Heard>;
  overreach(peerId: string): Promise<string[]>;
}

const PAGE = "<!doctype html><title>check</title><body><script src=/client.js></script><script src=/page.js></script>";

/** Opens one Chromium page that holds every peer of a check. */
export async function openVoices(): Promise<{ voices: Voices; close: () => Promise<void> }> {
  const { chromium } = sdkRequire("@playwright/test") as Playwright;
  const files = new Map([
    ["/", { type: "text/html", body: Buffer.from(PAGE) }],
    ["/page.js", { type: "text/javascript", body: await readFile(new URL("./page.js", import.meta.url)) }],
    ["/client.js", { type: "text/javascript", body: await readFile(sdkRequire.resolve("livekit-client")) }],
  ]);
  const server = createServer((request, response) => {
    const file = files.get(request.url ?? "");
    response.writeHead(file ? 200 : 404, { "content-type": file?.type ?? "text/plain" });
    response.end(file?.body);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  // PW_CHROMIUM_PATH names another browser when Playwright's own build is absent.
  const executablePath = process.env.PW_CHROMIUM_PATH;
  const browser = await chromium.launch({
    args: ["--autoplay-policy=no-user-gesture-required"],
    ...(executablePath && { executablePath }),
  });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);

  const call =
    (name: string) =>
    (...args: unknown[]) =>
      page.evaluate(`window.voices.${name}(...${JSON.stringify(args)})`);
  // Each function of page.js has the name and the shape that Voices gives it.
  const voices = new Proxy({} as Voices, { get: (_target, name) => call(String(name)) });
  return {
    voices,
    async close() {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
