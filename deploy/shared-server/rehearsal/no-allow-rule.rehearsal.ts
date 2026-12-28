import { enter, incoming } from "./people.ts";
import { expect, test } from "./playwright.ts";
import { settings } from "./settings.ts";
import { restCredential, TurnSession, udpTransport } from "./turn-client.ts";

// The job runs this file alone, while coturn lacks the rule for the address of LiveKit.
test("req-001-shared-stack AC-3: without the rule of coturn, a relayed call carries no audio", async ({ browser }) => {
  const { username, password } = restCredential(settings.TURN_SECRET, "rehearsal");
  const session = new TurnSession(udpTransport("127.0.0.1", 3478), username, password);
  expect((await session.allocate()).error).toBeUndefined();
  expect((await session.permit(settings.LIVEKIT_PRIVATE_IP)).error).toBe(403);
  session.close();

  const ada = await enter(browser, "strict", "Ada", "relay");
  const bo = await enter(browser, "strict", "Bo", "relay");
  for (const page of [ada, bo]) await page.getByRole("button", { name: "Talk" }).click();
  // The relay itself works, so only the refused address can stop the call.
  for (const page of [ada, bo]) {
    await expect
      .poll(() => page.evaluate(async () => {
        const kinds: string[] = [];
        for (const link of window.links) (await link.getStats()).forEach((entry: { type: string; candidateType?: string }) => entry.type === "local-candidate" && kinds.push(entry.candidateType ?? ""));
        return kinds;
      }), { timeout: 20_000 })
      .toContain("relay");
  }
  // The allowed call connects within a few seconds.
  await ada.waitForTimeout(12_000);
  for (const page of [ada, bo]) {
    expect(await page.evaluate(() => window.chat.voice.status)).not.toBe("on");
    expect(await incoming(page)).toBeUndefined();
  }
});
