import { expect, joinVoice, open, test } from "./people.ts";

test.describe("req-002-board-voice: the voice bar lists everyone in voice", () => {
  test("AC-2: a page out of voice lists the person in voice, and that person sees an empty list", async ({ browser, board }) => {
    const speaker = await open(browser, board, "Ada");
    const listener = await open(browser, board, "Bo");
    await speaker.mouse.move(300, 300);
    await expect(listener.getByTestId("voice-roster")).toBeHidden();
    await joinVoice(speaker);
    const roster = listener.getByTestId("voice-roster").getByRole("listitem");
    await expect(roster).toHaveText(["Ada Tester"]);
    await expect(speaker.getByTestId("voice-roster")).toBeHidden();
    await speaker.getByTestId("voice-mute").dispatchEvent("click");
    await expect(roster).toHaveText(["Ada Tester (muted)"]);
    await speaker.getByTestId("voice-leave").dispatchEvent("click");
    await expect(listener.getByTestId("voice-roster")).toBeHidden();
  });

  test("a person with two tabs in voice shows once, and one who left the canvas shows as off board", async ({ browser, board }) => {
    const first = await open(browser, board, "Ada");
    const second = await open(browser, board, "Ada", { beside: first });
    const listener = await open(browser, board, "Bo");
    await first.mouse.move(300, 300);
    await joinVoice(first);
    await joinVoice(second);
    const roster = listener.getByTestId("voice-roster").getByRole("listitem");
    await expect(roster).toHaveText(["Ada Tester"]);
    for (const tab of [first, second]) {
      await expect(tab.getByTestId("voice-roster")).toBeHidden();
      await tab.getByTestId("board-canvas").dispatchEvent("pointerleave");
    }
    await expect(roster).toHaveText(["Ada Tester (off board)"]);
  });
});
