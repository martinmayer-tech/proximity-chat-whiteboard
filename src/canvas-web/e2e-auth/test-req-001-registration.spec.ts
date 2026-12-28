import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { expect, test } from "../e2e/boards.ts";
import { openMailbox, type Mailbox } from "./mailbox.ts";
import { boardId, inviteFrom, signedInPage, user } from "./sign-in.ts";

// Both tests share the mailbox port.
test.describe.configure({ mode: "serial" });

let mailbox: Mailbox;
test.beforeAll(async () => {
  mailbox = await openMailbox();
});
test.afterAll(() => mailbox.close());

/** Opens the registration form from the page and fills in everything but the password. */
async function startRegistration(page: Page, address: string, name: string): Promise<(password: string) => Promise<void>> {
  await page.goto(address);
  await page.getByTestId("sign-in").click();
  await page.getByRole("link", { name: "Register" }).click();
  return async (password) => {
    await page.locator("#username").fill(name);
    await page.locator("#email").fill(`${name}@example.test`);
    await page.locator("#firstName").fill("New");
    await page.locator("#lastName").fill("Tester");
    await page.locator("#password").fill(password);
    await page.locator("#password-confirm").fill(password);
    await page.getByRole("button", { name: "Register" }).click();
  };
}

for (const tabs of ["one tab", "two tabs"]) {
  test(`req-001-account-policy and req-003-sign-up-return: an invited person registers with ${tabs}`, async ({ browser }) => {
    const board = boardId("signup");
    const owner = await signedInPage(await browser.newContext(), board, user(13));
    const link = await inviteFrom(owner);

    const context = await browser.newContext();
    const first = await context.newPage();
    const name = `new-person-${randomUUID().slice(0, 8)}`;
    const register = await startRegistration(first, link, name);
    await register("8letters");
    await expect(first.getByText("minimum length 12")).toBeVisible();
    await register(name);
    await expect(first.getByText("must not be equal to the username")).toBeVisible();
    await register(randomUUID());

    await expect(first.getByText("You need to verify your email address")).toBeVisible();
    if (tabs === "two tabs") {
      // No session exists before the mail link. Keycloak then answers the first tab with a code it refuses.
      const second = await context.newPage();
      await second.goto(`/#${board}`);
      await second.getByTestId("sign-in").click();
      await expect(second.getByRole("heading", { name: "Sign in to your account" })).toBeVisible();
    }

    // A mail program opens the link in a new tab. That tab points back, and the first tab joins the board.
    const mailTab = await context.newPage();
    await mailTab.goto(await mailbox.linkFor(`${name}@example.test`));
    await expect(mailTab.getByTestId("started-elsewhere")).toBeVisible();
    await first.bringToFront();
    await expect(first.getByTestId("board-canvas")).toBeVisible({ timeout: 20_000 });
    await expect(first).toHaveURL(new RegExp(`#${board}$`));
    await expect(first.getByTestId("user-name")).toHaveText("New Tester");
    await owner.getByTestId("members-toggle").click();
    await expect(owner.getByTestId("members-panel").getByRole("listitem")).toHaveCount(2);
  });
}
