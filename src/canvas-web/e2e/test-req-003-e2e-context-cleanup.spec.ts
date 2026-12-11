import { expect, test } from "./boards.ts";

// The two tests share one worker and one browser, so the second sees what the first left open.
test.describe.serial("req-003-e2e-context-cleanup: contexts close after each test", () => {
  let before = 0;

  test("AC-1: a test opens three board pages", async ({ browser }) => {
    before = browser.contexts().length;
    for (let i = 0; i < 3; i++) await (await browser.newContext()).newPage();
    expect(browser.contexts().length).toBe(before + 3);
  });

  test("AC-1: the next test finds none of them open", async ({ browser }) => {
    expect(browser.contexts().length).toBe(before);
  });
});
