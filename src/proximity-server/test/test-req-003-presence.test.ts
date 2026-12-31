import type { Point } from "proximity-model";
import { describe, expect, it } from "vitest";
import { fakeAudio, makeApp, startLive, tick, until } from "./live-harness.ts";

const at = (x: number): Point => ({ x, y: 0 });

describe("req-003-presence", () => {
  it("tells the others when a person joins, moves, and goes", async () => {
    const { enter } = await startLive();
    const ann = await enter("ann");
    const bob = await enter("bob");
    expect((await ann.next("joined")).person).toEqual(bob.me);
    bob.send({ type: "move", position: at(3) });
    expect(await ann.next("moved")).toEqual({ type: "moved", moves: [{ peerId: bob.me.peerId, position: at(3) }] });
    bob.socket.close();
    expect(await ann.next("left")).toEqual({ type: "left", peerId: bob.me.peerId });
  });

  it("0000129: passes on where a person faces, until a move without it", async () => {
    const { enter, app, spaces } = await startLive();
    const ann = await enter("ann");
    const bob = await enter("bob");
    bob.send({ type: "move", position: at(3), facing: 90 });
    expect((await ann.next("moved")).moves).toEqual([{ peerId: bob.me.peerId, position: at(3), facing: 90 }]);
    expect(spaces.people(app, "hall").find(({ userId }) => userId === "bob")).toMatchObject({ position: at(3), facing: 90 });
    const cat = await enter("cat");
    const listed = cat.all("welcome")[0]!.people;
    expect(listed.find(({ userId }) => userId === "bob")).toMatchObject({ position: at(3), facing: 90 });
    expect(listed.find(({ userId }) => userId === "ann")).not.toHaveProperty("facing");
    bob.send({ type: "move", position: at(4) });
    expect((await ann.next("moved")).moves).toEqual([{ peerId: bob.me.peerId, position: at(4) }]);
    expect(spaces.people(app, "hall").find(({ userId }) => userId === "bob")).not.toHaveProperty("facing");
  });

  it("0000129: a welcome shows the facing that the others have, while a newer one waits for its batch", async () => {
    const { enter } = await startLive({ batchMs: 200 });
    const ann = await enter("ann");
    const bob = await enter("bob");
    ann.send({ type: "move", position: at(1) });
    await bob.next("moved");
    ann.send({ type: "move", position: at(1), facing: 45 });
    await tick(30);
    const cat = await enter("cat");
    expect(cat.all("welcome")[0]!.people.find(({ userId }) => userId === "ann")).not.toHaveProperty("facing");
    expect((await cat.next("moved")).moves).toEqual([{ peerId: ann.me.peerId, position: at(1), facing: 45 }]);
  });

  it.each([-1, 361, "90", null])("0000129: closes the socket for a facing of %j", async (facing) => {
    const { enter } = await startLive();
    const ann = await enter("ann");
    ann.sendRaw(JSON.stringify({ type: "move", position: at(1), facing }));
    expect(await ann.closed).toEqual({ code: 4400, reason: "frame" });
  });

  it("sends one batch with the newest position of each peer, and never a peer's own", async () => {
    const { enter, app, spaces } = await startLive({ batchMs: 60 });
    const ann = await enter("ann");
    const bob = await enter("bob");
    const cat = await enter("cat");
    // The first batch goes at once, so it opens the window for the next one.
    ann.send({ type: "move", position: at(1) });
    await cat.next("moved");
    for (let x = 2; x <= 9; x++) ann.send({ type: "move", position: at(x) });
    bob.send({ type: "move", position: at(20) });
    await until(() => spaces.people(app, "hall").every(({ userId, position }) => position?.x === { ann: 9, bob: 20 }[userId]));
    const moveOf = (peer: typeof ann, x: number) => ({ peerId: peer.me.peerId, position: at(x) });
    const both = (await cat.next("moved")).moves;
    expect(both).toHaveLength(2);
    expect(both).toEqual(expect.arrayContaining([moveOf(ann, 9), moveOf(bob, 20)]));
    expect((await ann.next("moved")).moves).toEqual([moveOf(bob, 20)]);
    await bob.next("moved");
    expect((await bob.next("moved")).moves).toEqual([moveOf(ann, 9)]);
    await tick(80);
    expect(cat.all("moved")).toHaveLength(2);
    expect(ann.all("moved")).toHaveLength(1);
  });

  it("holds batches at least the batch time apart", async () => {
    const { enter } = await startLive();
    const ann = await enter("ann");
    const bob = await enter("bob");
    const start = performance.now();
    for (let x = 0; x < 40; x++) {
      bob.send({ type: "move", position: at(x) });
      await tick(5);
    }
    await until(() => ann.all("moved").at(-1)?.moves[0]?.position.x === 39);
    const count = ann.all("moved").length;
    expect(count).toBeGreaterThan(1);
    expect(count).toBeLessThanOrEqual((performance.now() - start) / 50 + 2);
  });

  it("gives a newcomer each change once", async () => {
    const { enter, spaces, app } = await startLive({ batchMs: 100 });
    const ann = await enter("ann", { position: at(0) });
    const bob = await enter("bob");
    ann.send({ type: "move", position: at(1) });
    await bob.next("moved");
    ann.send({ type: "move", position: at(2) });
    await until(() => spaces.people(app, "hall")[0]?.position?.x === 2);
    const cat = await enter("cat");
    // The new position still waits for its batch, so the welcome holds the earlier one.
    expect(cat.all("welcome")[0]?.people[0]?.position).toEqual(at(1));
    expect((await cat.next("moved")).moves).toEqual([{ peerId: ann.me.peerId, position: at(2) }]);
    await tick(120);
    expect(cat.all("moved")).toHaveLength(1);
  });

  it("drops the move of a person who goes before the batch", async () => {
    const { enter } = await startLive({ batchMs: 60 });
    const ann = await enter("ann");
    const bob = await enter("bob");
    bob.send({ type: "move", position: at(1) });
    await ann.next("moved");
    bob.send({ type: "move", position: at(2) });
    bob.socket.close();
    await ann.next("left");
    await tick(80);
    expect(ann.frames.at(-1)?.type).toBe("left");
    expect(ann.all("moved").every(({ moves }) => moves.length === 1)).toBe(true);
    expect(ann.all("moved")).toHaveLength(1);
  });

  it("closes a client that sends too many frames, without harm to the others", async () => {
    const { enter } = await startLive({ framesPerSecond: 1, frameBurst: 20 });
    const ann = await enter("ann");
    const bob = await enter("bob");
    for (let x = 0; x < 40; x++) bob.send({ type: "move", position: at(x) });
    expect(await bob.closed).toEqual({ code: 4400, reason: "too-many-frames" });
    expect((await ann.next("left")).peerId).toBe(bob.me.peerId);
    expect(ann.socket.readyState).toBe(ann.socket.OPEN);
  });

  it("closes a reader that is too slow, and tells the others", async () => {
    const { enter, serverSockets } = await startLive({ maxBufferedBytes: 1000 });
    const ann = await enter("ann");
    const bob = await enter("bob");
    const cat = await enter("cat");
    const slow = serverSockets[1];
    if (!slow) throw new Error("no socket");
    Object.defineProperty(slow, "bufferedAmount", { get: () => 100_000 });
    ann.send({ type: "say", text: "one", ref: "1", position: at(1) });
    expect(await bob.closed).toEqual({ code: 1013, reason: "slow" });
    expect(bob.all("message")).toEqual([]);
    expect((await cat.next("message")).message.text).toBe("one");
    expect((await cat.next("left")).peerId).toBe(bob.me.peerId);
  });

  it("does not count the size of the welcome against a reader", async () => {
    const { enter, serverSockets } = await startLive({ maxBufferedBytes: 0 });
    const ann = await enter("ann");
    const size = Buffer.byteLength(JSON.stringify(ann.all("welcome")[0]));
    const socket = serverSockets[0];
    if (!socket) throw new Error("no socket");
    let unread = size;
    Object.defineProperty(socket, "bufferedAmount", { get: () => unread });
    ann.send({ type: "say", text: "one", ref: "1", position: at(1) });
    await ann.next("message");
    unread = size + 1;
    ann.send({ type: "say", text: "two", ref: "2", position: at(1) });
    expect((await ann.closed).code).toBe(1013);
  });

  it("ends a peer that answers no ping, and keeps one that does", async () => {
    const { enter, connect } = await startLive({ pingMs: 40 });
    const ann = await enter("ann");
    const dead = await connect("hall", { autoPong: false });
    dead.send({ type: "join", accessToken: "bob" });
    const { peerId } = await dead.next("welcome");
    expect((await ann.next("left")).peerId).toBe(peerId);
    expect((await dead.closed).code).toBe(1006);
    await tick(100);
    expect(ann.socket.readyState).toBe(ann.socket.OPEN);
  });

  it("answers a ping to that page only, also with voice on", async () => {
    const { enter } = await startLive({ audio: fakeAudio() });
    const ann = await enter("ann");
    const bob = await enter("bob");
    ann.send({ type: "ping" });
    expect(await ann.next("pong")).toEqual({ type: "pong" });
    ann.send({ type: "voice", state: "live" });
    await ann.next("audio");
    ann.send({ type: "ping" });
    await ann.next("pong");
    bob.send({ type: "ping" });
    await bob.next("pong");
    expect([ann.all("pong").length, bob.all("pong").length]).toEqual([2, 1]);
  });

  it("holds a ping to the rules of any other frame", async () => {
    const { enter, connect } = await startLive({ framesPerSecond: 1, frameBurst: 5 });
    const early = await connect();
    early.send({ type: "ping" });
    expect(await early.closed).toEqual({ code: 4400, reason: "frame" });
    const eager = await connect();
    eager.send({ type: "join", accessToken: "ann" });
    eager.send({ type: "ping" });
    await eager.next("pong");
    expect(eager.frames.map(({ type }) => type)).toEqual(["welcome", "pong"]);
    const bob = await enter("bob");
    for (let count = 0; count < 6; count++) bob.send({ type: "ping" });
    expect(await bob.closed).toEqual({ code: 4400, reason: "too-many-frames" });
  });

  it("keeps two apps with the same space name apart", async () => {
    const { enter, allow, spaces, app } = await startLive();
    const other = makeApp({ id: "other" });
    allow("bob", { app: other });
    const ann = await enter("ann");
    const bob = await enter("bob");
    expect(bob.all("welcome")[0]?.people).toHaveLength(1);
    bob.send({ type: "say", text: "hi", ref: "1", position: at(1) });
    await bob.next("message");
    expect(spaces.messages(app, "hall", { limit: 200 })).toEqual([]);
    expect(spaces.messages(other, "hall", { limit: 200 })).toHaveLength(1);
    expect(ann.frames.map(({ type }) => type)).toEqual(["welcome"]);
  });

  it("forgets a space once the last person goes", async () => {
    const { enter, spaces, app } = await startLive();
    const ann = await enter("ann");
    const bob = await enter("bob");
    ann.socket.close();
    await bob.next("left");
    expect(spaces.count(app.id)).toBe(1);
    bob.socket.close();
    await until(() => spaces.count(app.id) === 0);
    expect(spaces.people(app, "hall")).toEqual([]);
  });
});
