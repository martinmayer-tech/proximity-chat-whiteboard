import type { Page } from "@playwright/test";
import { watchPolicy } from "../e2e/built-page.ts";
import { expect, heard, joinVoice, open, peerId, test } from "./people.ts";

type Connections = { connections: RTCPeerConnection[] };

/** The bytes of audio that the page received. The built page has no test hooks, so this reads its connections. */
const received = (page: Page) =>
  page.evaluate(async () => {
    let bytes = 0;
    for (const connection of (window as unknown as Connections).connections) {
      for (const entry of (await connection.getStats()).values() as Iterable<{ type: string; bytesReceived?: number }>) {
        if (entry.type === "inbound-rtp") bytes += entry.bytesReceived ?? 0;
      }
    }
    return bytes;
  });

async function keepConnections(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const connections: RTCPeerConnection[] = [];
    Object.assign(window, { connections });
    window.RTCPeerConnection = class extends RTCPeerConnection {
      constructor(configuration?: RTCConfiguration) {
        super(configuration);
        connections.push(this);
      }
    };
  });
}

test.describe("req-002-board-voice: the built page", () => {
  test("AC-1: voice works under the policy, with no violation, and its code loads on the join", async ({ browser, board }) => {
    // The first test of a worker with this fixture waits for the production build.
    test.setTimeout(150_000);
    const address = await board.stack.builtPage();
    let violations: string[] = [];
    const scripts: string[] = [];
    const ada = await open(browser, board, "Ada", {
      address,
      before: async (page) => {
        violations = await watchPolicy(page);
        page.on("request", (request) => void (request.resourceType() === "script" && scripts.push(request.url())));
        await keepConnections(page);
      },
    });
    const bo = await open(browser, board, "Bo");
    await joinVoice(bo);
    await expect(ada.getByTestId("voice-roster").getByRole("listitem")).toHaveText([/^Bo Tester/]);
    const atOpen = scripts.length;
    expect(await ada.evaluate(() => (window as unknown as Connections).connections.length)).toBe(0);

    await joinVoice(ada);
    await expect.poll(() => heard(bo), { timeout: 15_000 }).toHaveLength(1);
    await expect.poll(() => received(ada), { timeout: 15_000 }).toBeGreaterThan(0);
    expect(scripts.length).toBeGreaterThan(atOpen);
    expect(violations).toEqual([]);
  });

  test("req-003-no-test-hooks: a chat sets the voice hook on the dev server only", async ({ browser, board }) => {
    test.setTimeout(150_000);
    const dev = await open(browser, board, "Ada");
    expect(await peerId(dev)).toEqual(expect.any(String));
    const built = await open(browser, board, "Bo", { address: await board.stack.builtPage() });
    expect(await built.evaluate(() => ["__voice", "__board"].filter((name) => name in window))).toEqual([]);
  });
});
