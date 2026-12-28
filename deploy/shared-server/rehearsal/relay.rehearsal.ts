import { enter, expectAudible, incoming, talk } from "./people.ts";
import { expect, test } from "./playwright.ts";
import { settings } from "./settings.ts";
import { restCredential, tcpTransport, TurnSession, udpTransport } from "./turn-client.ts";

const { username, password } = restCredential(settings.TURN_SECRET, "rehearsal");

test.describe("req-001-shared-stack: through the shared relay", () => {
  test("AC-3: people who can use only the relay hear each other", async ({ browser }) => {
    const ada = await enter(browser, "strict", "Ada", "relay");
    const bo = await enter(browser, "strict", "Bo", "relay");
    await talk(ada);
    await talk(bo);
    await expectAudible(ada, true);
    await expectAudible(bo, true);
    for (const page of [ada, bo]) {
      // The browser offered its relay address alone, so no other path can carry these packets.
      expect((await incoming(page))?.ownKinds.filter((kind) => !kind.startsWith("prflx"))).toEqual(["relay over tls"]);
      expect(await page.evaluate(() => window.refusals)).toEqual([]);
    }
  });

  test("AC-3: the relay opens the address of LiveKit, and no other private one", async () => {
    const session = new TurnSession(udpTransport("127.0.0.1", 3478), username, password);
    try {
      expect((await session.allocate()).error).toBeUndefined();
      expect((await session.permit(settings.LIVEKIT_PRIVATE_IP)).error).toBeUndefined();
      // The neighbours on the shared network, other private ranges, and the metadata address of cloud servers.
      const neighbour = settings.LIVEKIT_PRIVATE_IP.replace(/\d+$/, "249");
      for (const peer of [neighbour, settings.LIVEKIT_PRIVATE_IP.replace(/\d+$/, "1"), "10.0.0.1", "192.168.1.1", "169.254.169.254"]) {
        expect({ peer, error: (await session.permit(peer)).error }).toEqual({ peer, error: 403 });
      }
    } finally {
      session.close();
    }
  });

  test("AC-3: the relay opens no TCP connection, so nobody reaches the admin port of LiveKit", async () => {
    const session = new TurnSession(await tcpTransport("127.0.0.1", 3478), username, password);
    try {
      expect((await session.allocate(6)).error).toBeGreaterThanOrEqual(400);
    } finally {
      session.close();
    }
  });
});
