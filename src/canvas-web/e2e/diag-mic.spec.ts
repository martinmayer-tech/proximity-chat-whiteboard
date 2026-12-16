import { test } from "@playwright/test";

test("diag: getUserMedia outcomes", async ({ page }) => {
  await page.goto("/");
  const run = (constraints: MediaStreamConstraints) =>
    page.evaluate(
      (c) =>
        Promise.race([
          navigator.mediaDevices.getUserMedia(c).then(
            (s) => `ok ${s.getAudioTracks().map((t) => t.label).join(",")}`,
            (e: Error) => `err ${e.name} ${e.message}`,
          ),
          new Promise<string>((r) => setTimeout(() => r("pending after 4s"), 4000)),
        ]),
      constraints,
    );
  console.log("DIAG audio:true", await run({ audio: true }));
  console.log("DIAG constraints", await run({ audio: { echoCancellation: true, noiseSuppression: true } }));
  console.log("DIAG devices", await page.evaluate(async () => JSON.stringify(await navigator.mediaDevices.enumerateDevices())));
  console.log("DIAG ua", await page.evaluate(() => navigator.userAgent));
});
