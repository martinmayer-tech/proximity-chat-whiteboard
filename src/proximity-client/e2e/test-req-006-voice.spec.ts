import type { Room } from "livekit-client";
import { enter, expect, expectAudible, levels, talk, test, visit, walk } from "./visitors.ts";
import { fakeVoiceFile } from "./fake-voice.ts";

const executablePath = process.env.PW_CHROMIUM_PATH;
test.use({
  launchOptions: {
    ...(executablePath ? { executablePath } : {}),
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", `--use-file-for-fake-audio-capture=${fakeVoiceFile()}`],
  },
});

test.describe("req-006-proximity-sdk: voice in the browser", () => {
  test("a voice comes from its side, and gets quieter with distance", async ({ browser, stack, space }) => {
    const ada = await visit(browser, stack, space, "Ada");
    const bo = await visit(browser, stack, space, "Bo");
    await walk(ada, 1000, 600);
    await walk(bo, 1200, 600);
    await talk(ada);
    await talk(bo);
    await expectAudible(ada, true);
    const place = () => ada.evaluate(() => window.chat.debug!.targets().voices[0]!.x);
    const near = await levels(ada, 2000);
    expect(near.right - near.left).toBeGreaterThanOrEqual(6);

    await walk(bo, 1500, 600);
    await expect.poll(place).toBeGreaterThan(1490);
    await ada.waitForTimeout(500);
    const far = await levels(ada, 2000);
    // 200 to 500 units is 8 dB by the inverse law.
    expect(near.total - far.total).toBeGreaterThanOrEqual(6);

    await walk(bo, 800, 600);
    await expect.poll(place).toBeLessThan(810);
    await ada.waitForTimeout(500);
    const left = await levels(ada, 2000);
    expect(left.left - left.right).toBeGreaterThanOrEqual(6);
  });

  test("LiveKit sends no voice of a far person, even to a changed page that asks for it", async ({ browser, stack, space }) => {
    const [ada, bo, cy] = [await visit(browser, stack, space, "Ada"), await visit(browser, stack, space, "Bo"), await visit(browser, stack, space, "Cy")];
    await walk(ada, 100, 600);
    await walk(cy, 300, 600);
    await walk(bo, 1900, 600);
    for (const page of [ada, bo, cy]) await talk(page);
    const [boId, cyId] = [await bo.evaluate(() => window.chat.me.peerId), await cy.evaluate(() => window.chat.me.peerId)];
    // The page goes around the SDK's choice, and asks LiveKit for each voice itself.
    const askForAll = () =>
      ada.evaluate(() => {
        const { room } = (window.chat as unknown as { session: { stay: { link: { room: Room } } } }).session.stay.link;
        const asked: string[] = [];
        for (const { identity, trackPublications } of room.remoteParticipants.values()) {
          for (const publication of trackPublications.values()) {
            publication.setSubscribed(true);
            asked.push(identity);
          }
        }
        return asked.sort();
      });
    await expect.poll(askForAll).toEqual([boId, cyId].sort());
    const received = () => ada.evaluate(async () => (await window.chat.debug!.stats()).filter(({ bytesReceived }) => bytesReceived > 0).map(({ peerId }) => peerId));
    // The voice in range proves that the request and the measurement work.
    await expect.poll(received).toEqual([cyId]);
    await ada.waitForTimeout(2000);
    expect(await received()).toEqual([cyId]);
  });

  test("a removal ends voice and the visit, and the others hear silence", async ({ browser, stack, space }) => {
    const ada = await visit(browser, stack, space, "Ada");
    const bo = await visit(browser, stack, space, "Bo");
    await talk(ada);
    await talk(bo);
    await expectAudible(ada, true);
    await bo.evaluate(() => {
      const log: string[] = [];
      Object.assign(window, { log });
      window.chat.on("voice", ({ status }) => log.push(status));
    });
    expect(await stack.remove(space, "bo")).toBe(204);
    await expect(bo.getByRole("status")).toHaveText("Problem: removed");
    expect(await bo.evaluate(() => (window as unknown as { log: string[] }).log.at(-1))).toBe("off");
    await expect(ada.locator('[data-person="bo"]')).toHaveCount(0);
    await expectAudible(ada, false);
  });

  test("a reload and a return from history bring the person back to a working voice", async ({ browser, stack, space }) => {
    const ada = await visit(browser, stack, space, "Ada");
    const bo = await visit(browser, stack, space, "Bo");
    await talk(ada);
    await talk(bo);
    await expectAudible(ada, true);
    await bo.reload();
    await expect(ada.locator('[data-person="bo"]')).toHaveCount(0);
    await enter(bo, stack, space, "Bo");
    await talk(bo);
    await expectAudible(ada, true);
    await expectAudible(bo, true);

    await bo.goto("about:blank");
    await expect(ada.locator('[data-person="bo"]')).toHaveCount(0);
    await bo.goBack();
    // Chromium restores the page from its cache, or loads it anew. Both must end in a working page.
    if (await bo.getByRole("button", { name: "Join the space" }).isVisible()) {
      await enter(bo, stack, space, "Bo");
      await talk(bo);
    }
    await expect(ada.locator('[data-person="bo"]')).toHaveCount(1);
    await expectAudible(ada, true);
  });

  test("voice and messages come back after the service restarts", async ({ browser, stack, space }) => {
    const ada = await visit(browser, stack, space, "Ada");
    const bo = await visit(browser, stack, space, "Bo");
    await talk(ada);
    await talk(bo);
    await expectAudible(ada, true);
    await stack.restart();
    for (const page of [ada, bo]) {
      await expect(page.getByRole("status")).toHaveText("In the space", { timeout: 20_000 });
      await expect.poll(() => page.evaluate(() => window.chat.voice.status), { timeout: 20_000 }).toBe("on");
    }
    await expect(ada.locator('[data-person="bo"]')).toHaveCount(1);
    await expectAudible(ada, true);
    await expectAudible(bo, true);
    await bo.getByLabel("Message").fill("Still here");
    await bo.getByRole("button", { name: "Send" }).click();
    await expect(ada.locator("#messages li")).toHaveText(["Bo: Still here"]);
  });
});
