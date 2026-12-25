import type { Browser, Page } from "@playwright/test";
import { expect, test } from "./boards.ts";
import { fakeVoiceFile } from "./fake-voice.ts";

const executablePath = process.env.PW_CHROMIUM_PATH;
test.use({
  launchOptions: {
    ...(executablePath ? { executablePath } : {}),
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", `--use-file-for-fake-audio-capture=${fakeVoiceFile()}`],
  },
});

async function openBoard(browser: Browser, id: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto(`/#${id}`);
  await expect(page.getByTestId("board-canvas")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("connection-banner")).toBeHidden({ timeout: 10_000 });
  return page;
}

test.describe("req-001-voice-roster: the voice bar lists everyone in voice", () => {
  test("AC-1: a page out of voice lists the person in voice, and that person sees an empty list", async ({ browser }) => {
    const id = `roster-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
    const speaker = await openBoard(browser, id);
    const listener = await openBoard(browser, id);
    await speaker.mouse.move(300, 300);
    await expect(listener.getByTestId("voice-roster")).toBeHidden();
    await speaker.getByTestId("voice-join").dispatchEvent("click");
    await expect(speaker.getByTestId("voice-leave")).toBeVisible();
    await expect(listener.getByTestId("voice-roster")).toContainText("Anonymous");
    await expect(speaker.getByTestId("voice-roster")).toBeHidden();
    await speaker.getByTestId("voice-mute").dispatchEvent("click");
    await expect(listener.getByTestId("voice-roster")).toContainText("(muted)");
  });
});
