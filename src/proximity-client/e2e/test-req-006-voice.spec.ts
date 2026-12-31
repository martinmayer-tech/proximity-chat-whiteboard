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

  test("0000129: the page shows who talks, and someone who goes out of range while they talk goes dark", async ({ browser, stack, space }) => {
    const [ada, bo] = [await visit(browser, stack, space, "Ada"), await visit(browser, stack, space, "Bo")];
    await walk(ada, 100, 600);
    await walk(bo, 300, 600);
    await talk(ada);
    await talk(bo);
    const lit = (who: string) => ada.locator(`[data-person="${who}"][data-speaking]`);
    await expect(lit("ada")).toHaveCount(1, { timeout: 15_000 });
    await expect(lit("bo")).toHaveCount(1, { timeout: 15_000 });
    // Both a voice from the network and the own microphone have a level. A few hundred ms cover the swell of the fake voice.
    const loudest = (who: "me" | "bo") =>
      ada.evaluate(async (name) => {
        const { chat } = window;
        const { peerId } = name === "me" ? chat.me : chat.people.find(({ userId }) => userId === name)!;
        let top = 0;
        for (let i = 0; i < 20; i++) {
          top = Math.max(top, chat.level(peerId));
          await new Promise((resolve) => setTimeout(resolve, 25));
        }
        return top;
      }, who);
    expect(await loudest("me")).toBeGreaterThan(0.5);
    expect(await loudest("bo")).toBeGreaterThan(0.5);

    await bo.getByRole("button", { name: "Mute", exact: true }).click();
    await expect(lit("bo")).toHaveCount(0);
    await expect(lit("ada")).toHaveCount(1);
    await expect.poll(() => loudest("bo")).toBe(0);
    await bo.getByRole("button", { name: "Unmute" }).click();
    await expect(lit("bo")).toHaveCount(1);

    await walk(bo, 1900, 600);
    await expect(lit("bo")).toHaveCount(0);
    // Bo goes quiet out of range, so Ada's page gets no news of it. Back in range, Bo must stay dark.
    await bo.getByRole("button", { name: "Mute", exact: true }).click();
    await walk(bo, 300, 600);
    await expect.poll(() => ada.evaluate(() => window.chat.hearing.length)).toBe(1);
    await ada.waitForTimeout(1500);
    await expect(lit("bo")).toHaveCount(0);
    await bo.getByRole("button", { name: "Unmute" }).click();
    await expect(lit("bo")).toHaveCount(1);
  });

  test("0000129: turning moves a voice to the other ear, and a person who faces away gets quieter", async ({ browser, stack, space }) => {
    const [ada, bo] = [await visit(browser, stack, space, "Ada"), await visit(browser, stack, space, "Bo")];
    await walk(ada, 1000, 600);
    await walk(bo, 1200, 600);
    await talk(ada);
    await talk(bo);
    await expectAudible(ada, true);
    const face = (page: typeof ada, degrees: number) => page.evaluate((value) => window.chat.face(value), degrees);
    const facingOfBo = () => ada.evaluate(() => window.chat.people.find(({ userId }) => userId === "bo")!.facing);

    // Bo is on the right of Ada, who faces up the page. After half a turn, Bo is on the left.
    const right = await levels(ada, 1500);
    expect(right.right - right.left).toBeGreaterThanOrEqual(6);
    await face(ada, 180);
    await ada.waitForTimeout(700);
    const left = await levels(ada, 1500);
    expect(left.left - left.right).toBeGreaterThanOrEqual(6);

    await face(bo, 270);
    await expect.poll(facingOfBo).toBe(270);
    await ada.waitForTimeout(700);
    const towards = await levels(ada, 1500);
    await face(bo, 90);
    await expect.poll(facingOfBo).toBe(90);
    await ada.waitForTimeout(700);
    const away = await levels(ada, 1500);
    // The volume behind a speaker is 0.7, which is 3 dB down.
    expect(towards.total - away.total).toBeGreaterThanOrEqual(2);
    expect(towards.total - away.total).toBeLessThanOrEqual(4.5);
    await expectAudible(ada, true);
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
