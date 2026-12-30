import { CLOSE_CODES, CONTRACT_VERSION } from "proximity-model";
import { describe, expect, it } from "vitest";
import { Refusal, type Caller } from "../src/types.ts";
import { ORIGIN, gate, makeApp, startLive, tick, until } from "./live-harness.ts";

const POINT = { x: 1, y: 2 };

describe("req-003-join", () => {
  it("welcomes a person with the rules of the app and everyone there", async () => {
    const { enter, app } = await startLive();
    const ann = await enter("ann", { position: POINT });
    const bob = await enter("bob");
    const welcome = bob.all("welcome")[0];
    expect(welcome).toEqual({
      type: "welcome",
      contract: CONTRACT_VERSION,
      peerId: bob.me.peerId,
      userId: "bob",
      name: "Name of bob",
      app: "game",
      space: "hall",
      distances: app.distances,
      nearest: 20,
      maxLength: 500,
      voice: false,
      people: [
        { peerId: ann.me.peerId, userId: "ann", name: "Name of ann", position: POINT, voice: "off" },
        { peerId: bob.me.peerId, userId: "bob", name: "Name of bob", position: null, voice: "off" },
      ],
      messages: [],
    });
    expect(await ann.next("joined")).toEqual({ type: "joined", person: bob.me });
    expect(bob.all("joined")).toEqual([]);
  });

  const refusal = async (accessToken: string, settings: Parameters<typeof startLive>[0] = {}, changes: Partial<Caller> = {}, origin?: string) => {
    const harness = await startLive(settings);
    harness.allow("changed", changes);
    const client = await harness.connect("hall", { origin });
    client.send({ type: "join", accessToken });
    return client.closed;
  };

  it("closes for a bad, expired, or backend token, and for a foreign origin", async () => {
    expect(await refusal("bad")).toEqual({ code: 4401, reason: "token" });
    expect(await refusal("changed", {}, { expiresAt: Date.now() - 1 })).toEqual({ code: 4401, reason: "expired" });
    expect(await refusal("changed", {}, { role: "backend" })).toEqual({ code: 4403, reason: "app" });
    expect(await refusal("ann", {}, {}, "http://other.test")).toEqual({ code: 4403, reason: "origin" });
  });

  it("closes for an unknown app, and asks to try later when no check can run", async () => {
    const failing = (error: Error) => ({ checkToken: () => Promise.reject(error) });
    expect(await refusal("ann", failing(new Refusal(403, "unknown-app")))).toEqual({ code: 4403, reason: "app" });
    expect(await refusal("ann", failing(new Refusal(503, "auth-unavailable")))).toEqual({ code: 1013, reason: "auth" });
    expect(await refusal("ann", failing(new TypeError("private words")))).toEqual({ code: 1013, reason: "auth" });
  });

  it("logs the kind of an unexpected error, never its text", async () => {
    const harness = await startLive({ checkToken: () => Promise.reject(new TypeError("private words")) });
    const client = await harness.connect();
    client.send({ type: "join", accessToken: "ann" });
    await client.closed;
    expect(harness.logs).toContainEqual(expect.objectContaining({ msg: "join-failed", error: "TypeError", space: "hall" }));
    expect(harness.logText()).not.toContain("private words");
  });

  it("lets in an origin of the token's app", async () => {
    const { connect } = await startLive();
    const client = await connect("hall", { origin: ORIGIN });
    client.send({ type: "join", accessToken: "ann" });
    expect((await client.next("welcome")).userId).toBe("ann");
  });

  it("closes with 4408 when no join comes in time, or its check never ends", async () => {
    const { connect } = await startLive({ joinTimeoutMs: 30, checkToken: () => new Promise(() => undefined) });
    const silent = await connect();
    expect(await silent.closed).toEqual({ code: CLOSE_CODES.joinTimeout, reason: "join" });
    const stuck = await connect();
    stuck.send({ type: "join", accessToken: "ann" });
    expect((await stuck.closed).code).toBe(4408);
  });

  it("keeps a joined socket past the join time", async () => {
    const { enter } = await startLive({ joinTimeoutMs: 60 });
    const ann = await enter("ann");
    await tick(100);
    expect(ann.socket.readyState).toBe(ann.socket.OPEN);
  });

  it("plays frames that arrive during the check, in order, and refuses a flood of them", async () => {
    const checked = gate();
    const app = makeApp();
    const checkToken = async (token = "") => {
      await checked.promise;
      return { app, role: "person", userId: token, name: token, expiresAt: Date.now() + 60_000 } satisfies Caller;
    };
    const { connect, spaces } = await startLive({ checkToken, app });
    const eager = await connect();
    eager.send({ type: "join", accessToken: "ann" });
    for (let x = 1; x <= 32; x++) eager.send({ type: "move", position: { x, y: 0 } });
    const flood = await connect();
    flood.send({ type: "join", accessToken: "bob" });
    for (let x = 1; x <= 33; x++) flood.send({ type: "move", position: { x, y: 0 } });
    expect(await flood.closed).toEqual({ code: 4400, reason: "too-many-frames" });
    checked.open();
    await eager.next("welcome");
    expect(spaces.people(app, "hall")).toEqual([expect.objectContaining({ userId: "ann", position: { x: 32, y: 0 } })]);
  });

  it("forgets a page that goes during the check", async () => {
    const checked = gate();
    const app = makeApp({ entry: "ticket" });
    const { connect, spaces, tickets } = await startLive({
      app,
      checkToken: () => checked.promise.then(() => ({ app, role: "person", userId: "ann", name: "Ann", expiresAt: Date.now() + 60_000 })),
    });
    const { ticket } = tickets.issue(app, "hall", "ann");
    const client = await connect();
    client.send({ type: "join", accessToken: "ann", ticket });
    await tick(10);
    client.socket.terminate();
    await tick(10);
    checked.open();
    await tick(10);
    expect(spaces.people(app, "hall")).toEqual([]);
    expect(tickets.open.has(ticket)).toBe(true);
  });

  it.each([
    ["text that is no JSON", "{"],
    ["an unknown type", '{"type":"dance"}'],
    ["a move without a number", '{"type":"move","position":{"x":"1","y":0}}'],
    ["a move past the limit", '{"type":"move","position":{"x":1000000001,"y":0}}'],
    ["a second join", '{"type":"join","accessToken":"ann"}'],
    ["a frame past 16 KiB", JSON.stringify({ type: "audio", more: "x".repeat(16 * 1024) })],
    ["a binary frame", Buffer.from('{"type":"audio"}')],
  ])("closes with 4400 for %s", async (_, data) => {
    const { enter } = await startLive();
    const ann = await enter("ann");
    ann.sendRaw(data);
    expect(await ann.closed).toEqual({ code: 4400, reason: "frame" });
  });

  it("closes with 4400 when the first frame is no join", async () => {
    const { connect } = await startLive();
    const client = await connect();
    client.send({ type: "move", position: POINT });
    expect(await client.closed).toEqual({ code: 4400, reason: "frame" });
  });

  it("caps the people of a space, the spaces of an app, and the connections of a person", async () => {
    const { enter, connect } = await startLive({ app: makeApp({ maxPeople: 2 }), maxSpaces: 2, maxConnections: 2 });
    const first = await enter("ann");
    await enter("ann");
    const join = async (user: string, space: string) => {
      const client = await connect(space);
      client.send({ type: "join", accessToken: user });
      return client.closed;
    };
    expect(await join("bob", "hall")).toEqual({ code: 4409, reason: "full" });
    expect(await join("ann", "yard")).toEqual({ code: 4429, reason: "connections" });
    await enter("bob", { space: "yard" });
    expect(await join("cat", "cellar")).toEqual({ code: 1013, reason: "spaces" });
    first.socket.close();
    await first.closed;
    expect((await enter("bob")).me.userId).toBe("bob");
    expect(await join("bob", "yard")).toEqual({ code: 4429, reason: "connections" });
  });

  it("frees one connection of a person for each socket that ends", async () => {
    const { enter, connect, spaces, app } = await startLive({ maxConnections: 2 });
    const full = async () => {
      const extra = await connect();
      extra.send({ type: "join", accessToken: "ann" });
      expect((await extra.closed).reason).toBe("connections");
    };
    const clients = [await enter("ann"), await enter("ann")];
    for (let round = 0; round < 2; round++) {
      await full();
      clients.shift()?.socket.close();
      await until(() => spaces.people(app, "hall").length === 1);
      clients.push(await enter("ann"));
    }
    await full();
    for (const client of clients.splice(0)) client.socket.close();
    await until(() => spaces.people(app, "hall").length === 0);
    await enter("ann");
    await enter("ann");
    await full();
  });

  it("closes every socket with 1012 on a restart, and takes no new one", async () => {
    const { enter, live, connect } = await startLive();
    const ann = await enter("ann");
    const bob = await enter("bob");
    await live.close();
    expect(await ann.closed).toEqual({ code: 1012, reason: "restart" });
    expect((await bob.closed).code).toBe(1012);
    expect(bob.all("left")).toEqual([]);
    const late = await connect();
    expect((await late.closed).code).toBe(1012);
  });

  it("ends a page that never answers the close of a restart", async () => {
    const { enter, live } = await startLive({ closeGraceMs: 30 });
    const ann = await enter("ann");
    ann.socket.pause();
    await live.close();
    ann.socket.resume();
    expect([1006, 1012]).toContain((await ann.closed).code);
  });

  it("closes when the token ends, and stays open after a renewal", async () => {
    const { connect, allow } = await startLive();
    allow("short", { userId: "ann", expiresAt: Date.now() + 80 });
    const renewed = await connect();
    renewed.send({ type: "join", accessToken: "short" });
    await renewed.next("welcome");
    const other = await connect();
    other.send({ type: "join", accessToken: "short" });
    renewed.send({ type: "token", accessToken: "ann" });
    expect(await other.closed).toEqual({ code: 4401, reason: "expired" });
    await tick(60);
    expect(renewed.socket.readyState).toBe(renewed.socket.OPEN);
  });

  it("refuses a renewal of another person, app, or role, and a bad one", async () => {
    const { enter, allow } = await startLive();
    allow("app", { userId: "ann", app: makeApp({ id: "other" }) });
    allow("role", { userId: "ann", role: "backend" });
    for (const accessToken of ["bob", "app", "role", "bad"]) {
      const ann = await enter("ann");
      ann.send({ type: "token", accessToken });
      expect(await ann.closed).toEqual({ code: 4401, reason: "token" });
    }
  });

  it("keeps the socket when the sign-in is down during a renewal", async () => {
    let down = false;
    const app = makeApp();
    const checkToken = () =>
      down
        ? Promise.reject(new Refusal(503, "auth-unavailable"))
        : Promise.resolve<Caller>({ app, role: "person", userId: "ann", name: "Ann", expiresAt: Date.now() + 60_000 });
    const { enter } = await startLive({ checkToken, app });
    const ann = await enter("ann");
    down = true;
    ann.send({ type: "token", accessToken: "ann" });
    ann.send({ type: "say", text: "hi", ref: "1", position: POINT });
    expect((await ann.next("message")).ref).toBe("1");
    expect(ann.socket.readyState).toBe(ann.socket.OPEN);
  });

  it("does nothing for a renewal that ends after the socket", async () => {
    const checked = gate<Caller>();
    const app = makeApp();
    const person: Caller = { app, role: "person", userId: "ann", name: "Ann", expiresAt: Date.now() + 60_000 };
    const harness = await startLive({ app, checkToken: (token) => (token === "ann" ? Promise.resolve(person) : checked.promise) });
    const { enter, spaces } = harness;
    const ann = await enter("ann");
    ann.send({ type: "token", accessToken: "slow" });
    await tick(10);
    ann.socket.terminate();
    await until(() => spaces.people(app, "hall").length === 0);
    checked.open({ ...person, expiresAt: 0 });
    await tick(10);
    const ends = harness.logs.filter(({ msg }) => msg === "socket-ended");
    expect(ends).toEqual([expect.objectContaining({ code: 1006 })]);
  });

  it("ends a refused socket that never answers the close frame", async () => {
    const { connect, serverSockets } = await startLive({ joinTimeoutMs: 20, refusedGraceMs: 40, joinedGraceMs: 60_000 });
    const silent = await connect();
    silent.socket.pause();
    const server = serverSockets[0];
    await until(() => server?.readyState === server?.CLOSING);
    await until(() => server?.readyState === server?.CLOSED, 1000);
  });

  it("gives a joined socket longer to answer the close frame", async () => {
    const { enter, serverSockets, spaces, app } = await startLive({ refusedGraceMs: 1, joinedGraceMs: 80 });
    const ann = await enter("ann");
    ann.socket.pause();
    const server = serverSockets[0];
    spaces.remove(app, "hall", "ann");
    await tick(30);
    expect(server?.readyState).toBe(server?.CLOSING);
    await until(() => server?.readyState === server?.CLOSED, 1000);
  });

  it("frees the place at once when the socket library refuses a frame", async () => {
    const { enter, serverSockets, spaces, app } = await startLive();
    const ann = await enter("ann");
    ann.socket.pause();
    // The library reports a broken frame as an error, while the page may never answer.
    serverSockets[0]?.emit("error", new Error("private words"));
    expect(spaces.people(app, "hall")).toEqual([]);
  });

  it("logs ids and codes only", async () => {
    const harness = await startLive();
    const ann = await harness.enter("ann", { position: { x: 12345, y: 2 } });
    ann.send({ type: "say", text: "private words", ref: "1" });
    await ann.next("message");
    ann.socket.close(1000);
    await until(() => harness.logs.length === 2);
    expect(harness.logs).toEqual([
      expect.objectContaining({ msg: "peer-joined", app: "game", space: "hall", peerId: ann.me.peerId }),
      expect.objectContaining({ msg: "socket-ended", app: "game", space: "hall", peerId: ann.me.peerId, code: 1000 }),
    ]);
    expect(harness.logText()).not.toMatch(/private words|12345|Name of/);
  });
});
