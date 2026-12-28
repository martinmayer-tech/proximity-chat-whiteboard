import { describe, expect, it } from "vitest";
import type { Caller } from "../src/types.ts";
import { fakeAudio, gate, makeApp, startLive, tick, until } from "./live-harness.ts";

describe("req-002-removal", () => {
  it("lets a person in once for each ticket", async () => {
    const app = makeApp({ entry: "ticket" });
    const { enter, connect, tickets } = await startLive({ app });
    const { ticket } = tickets.issue(app, "hall", "ann");
    await enter("ann", { ticket });
    const foreign = tickets.issue(app, "hall", "ann").ticket;
    for (const [accessToken, given] of [["ann", ticket], ["ann", undefined], ["bob", foreign]] as const) {
      const client = await connect();
      client.send({ type: "join", accessToken, ticket: given });
      expect(await client.closed).toEqual({ code: 4403, reason: "ticket" });
    }
  });

  it("uses up no ticket for a join that a cap or an expired token refuses", async () => {
    const app = makeApp({ entry: "ticket", maxPeople: 1 });
    const { enter, connect, tickets, allow } = await startLive({ app });
    allow("old", { userId: "bob", expiresAt: Date.now() - 1 });
    const ann = await enter("ann", { ticket: tickets.issue(app, "hall", "ann").ticket });
    const { ticket } = tickets.issue(app, "hall", "bob");
    for (const [accessToken, code] of [["bob", 4409], ["old", 4401]] as const) {
      const client = await connect();
      client.send({ type: "join", accessToken, ticket });
      expect((await client.closed).code).toBe(code);
    }
    ann.socket.close();
    await ann.closed;
    expect((await enter("bob", { ticket })).me.userId).toBe("bob");
  });

  it("closes every socket of the person in that space only, and ends their audio", async () => {
    const audio = fakeAudio();
    const { enter, spaces, app, tickets } = await startLive({ audio });
    const first = await enter("ann");
    const second = await enter("ann");
    const elsewhere = await enter("ann", { space: "yard" });
    const bob = await enter("bob");
    first.send({ type: "voice", state: "live" });
    await first.next("audio");
    const { ticket } = tickets.issue(app, "hall", "ann");

    spaces.remove(app, "hall", "ann");

    expect(spaces.people(app, "hall").map(({ userId }) => userId)).toEqual(["bob"]);
    expect(spaces.inVoice(app.id, "hall", first.me.peerId)).toBe(false);
    expect(await first.closed).toEqual({ code: 4403, reason: "removed" });
    expect(await second.closed).toEqual({ code: 4403, reason: "removed" });
    expect([(await bob.next("left")).peerId, (await bob.next("left")).peerId]).toEqual([first.me.peerId, second.me.peerId]);
    expect(audio.calls).toEqual([`token ${first.me.peerId}`, `remove ${first.me.peerId}`]);
    expect(tickets.open.has(ticket)).toBe(false);
    expect(elsewhere.socket.readyState).toBe(elsewhere.socket.OPEN);
    expect(bob.socket.readyState).toBe(bob.socket.OPEN);
  });

  it("voids tickets of a person who isn't there", async () => {
    const { spaces, app, tickets } = await startLive();
    tickets.issue(app, "hall", "ann");
    spaces.remove(app, "hall", "ann");
    expect(tickets.open.size).toBe(0);
    expect(spaces.count(app.id)).toBe(0);
  });

  it("refuses a join whose check ran during the removal, then lets the person come back", async () => {
    const checked = gate();
    const app = makeApp();
    const checkToken = async (token = "") => {
      await checked.promise;
      return { app, role: "person", userId: token, name: token, expiresAt: Date.now() + 60_000 } satisfies Caller;
    };
    const { connect, enter, spaces } = await startLive({ app, checkToken });
    const joining = async (user: string, space: string) => {
      const client = await connect(space);
      client.send({ type: "join", accessToken: user });
      return client;
    };
    const ann = await joining("ann", "hall");
    const bob = await joining("bob", "hall");
    const yard = await joining("ann", "yard");
    await tick(20);
    spaces.remove(app, "hall", "ann");
    checked.open();
    expect(await ann.closed).toEqual({ code: 4403, reason: "removed" });
    await bob.next("welcome");
    await yard.next("welcome");
    expect((await enter("ann")).me.userId).toBe("ann");
  });

  it("ignores frames that a removed page still sends", async () => {
    const { enter, spaces, app } = await startLive();
    const ann = await enter("ann");
    const bob = await enter("bob");
    ann.send({ type: "say", text: "last words", ref: "1", position: { x: 0, y: 0 } });
    spaces.remove(app, "hall", "ann");
    await ann.closed;
    await until(() => bob.all("left").length === 1);
    expect(bob.all("message")).toEqual([]);
  });
});
