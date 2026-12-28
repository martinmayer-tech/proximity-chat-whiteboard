import { expect, heard, joinVoice, open, peerId, test } from "./people.ts";

test("req-002-board-voice: voice comes back by itself after the service restarts, and the board stays open", async ({ browser, board }) => {
  test.setTimeout(90_000);
  const ada = await open(browser, board, "Ada");
  const bo = await open(browser, board, "Bo");
  await joinVoice(ada);
  await joinVoice(bo);
  await expect.poll(() => heard(ada), { timeout: 10_000 }).toHaveLength(1);
  const before = await peerId(bo);

  await board.stack.restartService();
  // A new peer id proves that the page joined the new process.
  await expect.poll(() => peerId(bo), { timeout: 30_000 }).not.toBe(before);
  await expect.poll(async () => (await heard(ada)).join(), { timeout: 30_000 }).toBe(await peerId(bo));
  await expect.poll(async () => (await heard(bo)).join(), { timeout: 30_000 }).toBe(await peerId(ada));
  for (const page of [ada, bo]) {
    await expect(page.getByTestId("voice-leave")).toBeVisible();
    await expect(page.getByTestId("connection-banner")).toBeHidden();
  }
});
