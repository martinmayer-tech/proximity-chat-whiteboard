import { enter, expect, expectAudible, talk, test, visit, walk } from "./visitors.ts";

test.describe("req-006-proximity-sdk: the sample page on another origin", () => {
  test("AC-1: two people see, read, and hear each other, and a far person is silent", async ({ browser, stack, space }) => {
    expect(new URL(stack.page).origin).not.toBe(new URL(stack.service).origin);
    const ada = await visit(browser, stack, space, "Ada");
    const bo = await visit(browser, stack, space, "Bo");
    await walk(ada, 300, 600);
    await walk(bo, 500, 600);
    await expect(ada.locator('[data-person="bo"]')).toHaveAttribute("transform", /translate\((49\d|50\d) /);
    await expect(bo.locator('[data-person="ada"] text')).toHaveText("Ada");

    await ada.getByLabel("Message").fill("Hello, <b>Bo</b>");
    await ada.getByRole("button", { name: "Send" }).click();
    for (const page of [ada, bo]) await expect(page.locator("#messages li")).toHaveText(["Ada: Hello, <b>Bo</b>"]);
    await expect(ada.getByLabel("Message")).toHaveValue("");

    await talk(ada);
    await talk(bo);
    await expectAudible(ada, true);
    await expectAudible(bo, true);
    await expect(ada.locator('[data-person="bo"]')).toHaveAttribute("data-voice", "live");

    await bo.getByRole("button", { name: "Mute" }).click();
    await expect(ada.locator('[data-person="bo"]')).toHaveAttribute("data-voice", "muted");
    await expectAudible(ada, false);
    await expectAudible(bo, true);
    await bo.getByRole("button", { name: "Unmute" }).click();
    await expectAudible(ada, true);

    // 1,500 away is past the distance where a voice closes.
    await walk(bo, 1800, 600);
    await expect.poll(() => ada.evaluate(() => window.chat.hearing.length)).toBe(0);
    await expect.poll(() => bo.evaluate(() => window.chat.hearing.length)).toBe(0);
    await expectAudible(ada, false);
    await walk(bo, 500, 600);
    await expectAudible(ada, true);
    await expectAudible(bo, true);
  });

  test("a double click on the join button joins once", async ({ page, stack, space }) => {
    await page.goto(stack.page);
    await page.getByLabel("Service").fill(stack.service);
    await page.getByLabel("Space", { exact: true }).fill(space);
    await page.getByLabel("Access token").fill(await stack.token("dee", "Dee"));
    await page.getByRole("button", { name: "Join the space" }).dblclick();
    await expect(page.getByRole("status")).toHaveText("In the space");
    await page.waitForTimeout(500);
    await expect(page.locator("[data-person]")).toHaveCount(1);
  });

  test("AC-2: a page that never joins voice fetches no LiveKit code", async ({ page, stack, space }) => {
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(request.url());
    });
    await page.goto(stack.page);
    await enter(page, stack, space, "Cy");
    await walk(page, 300, 300);
    await page.getByLabel("Message").fill("Only text");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.locator("#messages li")).toHaveCount(1);
    await page.waitForLoadState("networkidle");
    expect(scripts).toHaveLength(1);
    // The same page fetches one more script for voice, so the count above means something.
    await talk(page);
    expect(scripts.length).toBeGreaterThan(1);
    expect(scripts.slice(1).join()).toContain("livekit");
  });
});
