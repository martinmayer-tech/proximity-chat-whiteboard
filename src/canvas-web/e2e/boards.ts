import { expect, test as base } from "@playwright/test";

/**
 * The Playwright `test` for every e2e spec. After each test it closes each browser
 * context the test opened. Chromium gives one browser at most 16 WebGL contexts, so
 * open contexts from earlier tests would leave later pages with no board canvas.
 */
export const test = base.extend<{ closeOpenedContexts: void }>({
  closeOpenedContexts: [
    async ({ browser }, use) => {
      const before = new Set(browser.contexts());
      await use();
      await Promise.all(browser.contexts().filter((context) => !before.has(context)).map((context) => context.close()));
    },
    { auto: true },
  ],
});

export { expect };
