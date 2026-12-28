import { randomUUID } from "node:crypto";
import { connect } from "node:net";
import { backendToken, call, CHAT, enter, expectAudible, incoming, MEDIA, open, PAGE, signIn, talk } from "./people.ts";
import { expect, test } from "./playwright.ts";
import { settings } from "./settings.ts";

test.describe("req-001-shared-stack: through the shared Caddy and Keycloak", () => {
  test("AC-2: two signed-in people read and hear each other under the page's policy", async ({ browser }) => {
    // The service keeps the messages of a space for a while, so each run takes a new one.
    const space = `floor-${randomUUID()}`;
    const ada = await enter(browser, space, "Ada");
    const bo = await enter(browser, space, "Bo");
    await ada.getByLabel("Message").fill("Hello, <b>Bo</b>");
    await ada.getByRole("button", { name: "Send" }).click();
    for (const page of [ada, bo]) await expect(page.locator("#messages li")).toHaveText([/^Ada.*: Hello, <b>Bo<\/b>$/]);

    await talk(ada);
    await talk(bo);
    await expectAudible(ada, true);
    await expectAudible(bo, true);
    // The job blocks the private address of LiveKit on this machine, so the audio uses the published port, as people's does.
    for (const page of [ada, bo]) expect((await incoming(page))?.remote).toBe(`udp ${settings.PUBLIC_IP}:7882`);

    await bo.getByRole("button", { name: "Mute" }).click();
    await expectAudible(ada, false);
    for (const page of [ada, bo]) expect(await page.evaluate(() => window.refusals)).toEqual([]);
  });

  test("AC-2: the page runs under a policy that refuses other servers", async ({ browser }) => {
    const page = await open(browser);
    const reached = await page.evaluate((url) => fetch(url).then(() => true, () => false), `https://turn.${settings.DOMAIN}/`);
    expect(reached).toBe(false);
    // The test above expects no refusal, so this shows that it would see one.
    await expect.poll(() => page.evaluate(() => window.refusals.length)).toBe(1);
    expect((await call(PAGE)).status).toBe(200);
  });

  test("req-002 AC-2: the service takes the tokens of the page and the backend, and refuses one without the audience", async ({ browser }) => {
    const role = async (token: string) => {
      const { status, text } = await call(`${CHAT}/api/v1/me`, { token });
      return { status, role: (JSON.parse(text) as { role?: string }).role };
    };
    expect(await role(await backendToken())).toEqual({ status: 200, role: "backend" });
    const page = await open(browser);
    expect(await role(await signIn(page, "Ada"))).toMatchObject({ status: 200 });
    // The same realm signs this token for the same person. Only the audience differs.
    const other = await open(browser);
    expect(await role(await signIn(other, "Ada", "other-page"))).toMatchObject({ status: 401 });
    expect((await call(`${CHAT}/api/v1/me`)).status).toBe(401);
  });

  test("AC-2: the public hosts keep the inner paths private", async () => {
    for (const path of ["/healthz", "/api/v1/livekit", "/api/v1/livekit/webhook"]) expect({ path, status: (await call(CHAT + path)).status }).toEqual({ path, status: 404 });
    for (const path of ["/", "/twirp/livekit.RoomService/ListRooms", "/rtcx", "/settings"]) expect({ path, status: (await call(MEDIA + path)).status }).toEqual({ path, status: 404 });
    // LiveKit itself answers here, and refuses a visitor with no token.
    expect((await call(`${MEDIA}/rtc/validate`)).status).toBe(401);
  });

  test("AC-2: the server publishes the audio port for networks without UDP", async () => {
    const reached = await new Promise((resolve) => {
      const socket = connect({ host: settings.PUBLIC_IP, port: 7881, timeout: 5000 });
      for (const event of ["connect", "error", "timeout"]) socket.once(event, () => resolve((socket.destroy(), event)));
    });
    expect(reached).toBe("connect");
  });
});
