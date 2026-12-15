import { expect, test } from "../e2e/boards.ts";
import { boardId, signedInPage, user } from "./sign-in.ts";

const API = "http://localhost:1235";

test("req-001-token-panel AC-1 and AC-2: a Keycloak sign-in issues, uses, and revokes a token", async ({ browser, request }) => {
  const board = boardId("tokens");
  const page = await signedInPage(await browser.newContext(), board, user(4));

  await page.getByTestId("token-toggle").click();
  const panel = page.getByTestId("token-panel");
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("alert")).toHaveCount(0);
  await panel.getByLabel("Name").fill("e2e bot");
  await expect(panel.getByLabel("Boards")).toHaveValue(board);
  await panel.getByRole("button", { name: "Issue" }).click();

  const issued = page.getByTestId("token-issued");
  await expect(issued).toBeVisible();
  const token = (await issued.locator("code").textContent()) ?? "";
  expect(token.split(".")).toHaveLength(3);
  await expect(panel.getByRole("listitem")).toHaveCount(1);
  await expect(panel.getByRole("listitem")).toContainText("e2e bot (read");

  const read = await request.get(`${API}/api/v1/boards/${board}/notes`, { headers: { Authorization: `Bearer ${token}` } });
  expect(read.status()).toBe(200);

  await panel.getByRole("button", { name: "Revoke" }).click();
  await expect(panel.getByRole("listitem")).toHaveCount(0);
  const refused = await request.get(`${API}/api/v1/boards/${board}/notes`, { headers: { Authorization: `Bearer ${token}` } });
  expect(refused.status()).toBe(401);
});
