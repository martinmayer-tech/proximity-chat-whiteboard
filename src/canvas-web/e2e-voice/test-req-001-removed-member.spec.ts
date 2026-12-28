import { api, expect, heard, invite, joinVoice, open, people, stats, test, userId } from "./people.ts";

test.describe("req-001-space-tickets: a removal ends voice", () => {
  test("AC-2: the owner removes a member in voice, and the member's page and audio both end", async ({ browser, board }) => {
    const ada = await open(browser, board, "Ada");
    const bo = await open(browser, board, "Bo");
    await joinVoice(ada);
    await joinVoice(bo);
    await expect.poll(() => heard(ada), { timeout: 10_000 }).toHaveLength(1);

    expect((await api(board, "Ada", "DELETE", `members/${userId(board, "Bo")}`)).status).toBe(204);
    await expect.poll(async () => (await stats(ada)).length, { timeout: 5000 }).toBe(0);
    await expect.poll(async () => (await people(ada)).map(({ name }) => name)).toEqual(["Ada Tester"]);
    await expect(bo.getByTestId("refused-page")).toBeVisible();
  });

  test("AC-1 and AC-2: a client that ignores the board loses its socket too, and gets no new ticket", async ({ browser, board }) => {
    const ada = await open(browser, board, "Ada");
    await invite(board, "Cy");
    const answer = await api(board, "Cy", "POST", "space-ticket");
    expect(answer.status).toBe(201);
    const { ticket } = (await answer.json()) as { ticket: string };
    const accessToken = await board.stack.token(userId(board, "Cy"), "Cy Tester");

    // This client holds a socket to the service alone, so only the server side can end it.
    const socket = new WebSocket(`${board.stack.service.replace("http", "ws")}/api/v1/spaces/board:${board.id}/live`);
    const closed = new Promise<{ code: number; reason: string }>((resolve) => (socket.onclose = ({ code, reason }) => resolve({ code, reason })));
    socket.onopen = () => socket.send(JSON.stringify({ type: "join", accessToken, ticket }));
    await expect.poll(async () => (await people(ada)).map(({ name }) => name).sort()).toEqual(["Ada Tester", "Cy Tester"]);

    expect((await api(board, "Ada", "DELETE", `members/${userId(board, "Cy")}`)).status).toBe(204);
    expect(await closed).toEqual({ code: 4403, reason: "removed" });
    await expect.poll(async () => (await people(ada)).length).toBe(1);
    expect((await api(board, "Cy", "POST", "space-ticket")).status).toBe(403);
  });
});
