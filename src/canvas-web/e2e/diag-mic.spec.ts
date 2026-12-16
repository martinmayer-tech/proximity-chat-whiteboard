import { test } from "@playwright/test";

test("diag: join voice errors", async ({ page }) => {
  page.on("pageerror", (e) => console.log("DIAG pageerror", e.name, e.message, e.stack?.split("\n").slice(0, 4).join(" | ")));
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log("DIAG console", m.type(), m.text()); });
  await page.goto(`/#diag-${Date.now()}`);
  await page.getByTestId("board-canvas").waitFor();
  await page.waitForTimeout(2000);
  await page.getByTestId("voice-join").click();
  await page.waitForTimeout(3000);
  console.log("DIAG status", await page.evaluate(() => (window as unknown as { __voice?: { status: () => string } }).__voice?.status()));
});
