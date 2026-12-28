import { once } from "node:events";
import { connect } from "node:net";
import { setTimeout as wait } from "node:timers/promises";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD_ORIGIN, closeCode, OPEN_ORIGIN, startHarness, upgrade, type Harness } from "./http-harness.ts";

const LIVE = "/api/v1/spaces/s1/live";

describe("req-001-upgrade", () => {
  let h: Harness;
  beforeEach(async () => {
    h = await startHarness({ maxWaiting: 2 });
  });
  afterEach(() => h.close());

  it("hands over a socket with its space and origin", async () => {
    expect((await upgrade(h.server.port, LIVE, { Origin: BOARD_ORIGIN })).status).toBe(101);
    expect((await upgrade(h.server.port, "/api/v1/spaces/room%3A2/live?x=1")).status).toBe(101);
    expect(h.live.accepted.map(({ space, origin }) => [space, origin])).toEqual([["s1", BOARD_ORIGIN], ["room:2", undefined]]);
  });

  it("admits the origins of every app", async () => {
    expect((await upgrade(h.server.port, LIVE, { Origin: OPEN_ORIGIN })).status).toBe(101);
  });

  it("refuses an unlisted origin", async () => {
    for (const origin of ["http://evil.test", "null", `${BOARD_ORIGIN}.evil.test`]) {
      expect(await upgrade(h.server.port, LIVE, { Origin: origin })).toEqual({ status: 403, body: '{"error":"origin-not-allowed"}' });
    }
    expect(h.live.accepted).toEqual([]);
  });

  it("answers 404 for another path or a bad space name", async () => {
    for (const path of ["/", "/api/v1/me", "/api/v1/spaces/s1/people", "/api/v1/spaces/-s/live", "/api/v1/spaces/%zz/live", `${LIVE}/x`]) {
      expect(await upgrade(h.server.port, path, { Origin: BOARD_ORIGIN }), path).toEqual({ status: 404, body: '{"error":"not-found"}' });
    }
  });

  it("caps the sockets that sent no frame yet", async () => {
    const first = await upgrade(h.server.port, LIVE);
    const second = await upgrade(h.server.port, LIVE);
    expect(await upgrade(h.server.port, LIVE)).toEqual({ status: 429, body: '{"error":"rate-limited"}' });
    first.socket?.send("{}");
    await vi.waitFor(async () => expect((await upgrade(h.server.port, LIVE)).status).toBe(101));
    expect((await upgrade(h.server.port, LIVE)).status).toBe(429);
    // The first socket gave its place back at its first frame, so its close frees no other place.
    first.socket?.close();
    h.live.accepted[0]?.socket.close();
    await closeCode(first.socket!);
    expect((await upgrade(h.server.port, LIVE)).status).toBe(429);
    second.socket?.close();
    await vi.waitFor(async () => expect((await upgrade(h.server.port, LIVE)).status).toBe(101));
  });

  it("closes a socket on a frame past 16 KiB, and keeps running", async () => {
    const fits = await upgrade(h.server.port, LIVE);
    const received = new Promise<number>((resolve) => h.live.accepted[0]?.socket.once("message", (data) => resolve((data as Buffer).toString().length)));
    fits.socket?.send("x".repeat(16 * 1024));
    expect(await received).toBe(16 * 1024);
    fits.socket?.send("x".repeat(16 * 1024 + 1));
    expect(await closeCode(fits.socket!)).toBe(1009);
    expect((await h.call("GET", "/healthz")).status).toBe(200);
  });

  it("offers no compression", async () => {
    const { socket } = await upgrade(h.server.port, LIVE);
    expect(socket?.extensions).toBe("");
  });

  it("survives a client that resets during a refused upgrade", async () => {
    for (const path of ["/none", LIVE]) {
      await new Promise<void>((resolve) => {
        const socket = connect(h.server.port, "127.0.0.1", () => {
          socket.write(`GET ${path} HTTP/1.1\r\nHost: x\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n`);
          socket.resetAndDestroy();
        });
        socket.on("error", () => undefined);
        socket.on("close", () => resolve());
      });
    }
    expect((await h.call("GET", "/healthz")).status).toBe(200);
  });

  it("refuses a broken handshake", async () => {
    const answer = await new Promise<string>((resolve) => {
      let text = "";
      const socket = connect(h.server.port, "127.0.0.1", () => socket.write(`GET ${LIVE} HTTP/1.1\r\nHost: x\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n`));
      socket.on("data", (chunk: Buffer) => (text += String(chunk)));
      socket.on("close", () => resolve(text));
    });
    expect(answer).toMatch(/^HTTP\/1\.1 400 /);
    expect(h.live.accepted).toEqual([]);
  });
});

describe("req-001-waiting-per-client", () => {
  let h: Harness;
  afterEach(() => h.close());
  const from = async (forwarded: string) => (await upgrade(h.server.port, LIVE, { "X-Forwarded-For": forwarded })).status;

  it("caps one address without holding back another, and ignores a header that nobody vouches for", async () => {
    h = await startHarness({ maxWaitingPerClient: 1 });
    expect(await from("1.1.1.1")).toBe(101);
    expect(await from("2.2.2.2")).toBe(429);
    expect((await upgrade(h.server.port, LIVE, {}, "127.0.0.2")).status).toBe(101);
  });

  it("holds 50 sockets of one address by default", async () => {
    h = await startHarness();
    const answers = await Promise.all(Array.from({ length: 51 }, () => upgrade(h.server.port, LIVE)));
    expect(answers.map(({ status }) => status).sort()).toEqual([...Array<number>(50).fill(101), 429]);
  });

  it("takes the last forwarded address behind a trusted proxy", async () => {
    h = await startHarness({ maxWaitingPerClient: 1, trustProxy: true });
    expect(await from("9.9.9.9, 1.1.1.1")).toBe(101);
    expect(await from("8.8.8.8,1.1.1.1")).toBe(429);
    expect(await from("1.1.1.1, 2.2.2.2")).toBe(101);
    // A bad entry falls back to the peer.
    expect(await from("nonsense")).toBe(101);
    expect((await upgrade(h.server.port, LIVE)).status).toBe(429);
  });

  it("counts an IPv6 network as one client, because one client can use every address in it", async () => {
    h = await startHarness({ maxWaitingPerClient: 1, trustProxy: true });
    expect(await from("2001:db8:1:2::1")).toBe(101);
    expect(await from("2001:0DB8:1:2:a:b:c:d")).toBe(429);
    expect(await from("2001:db8:1:3::1")).toBe(101);
    expect(await from("2001:db8::1")).toBe(101);
    expect(await from("2001:db8:0:0:5::")).toBe(429);
    expect(await from("::ffff:3.3.3.3")).toBe(101);
    expect(await from("3.3.3.3")).toBe(429);
    expect(await from("::ffff:4.4.4.4")).toBe(101);
  });

  it("frees a place when the service closes the socket, before the client answers", async () => {
    h = await startHarness({ maxWaitingPerClient: 1 });
    const { socket } = await upgrade(h.server.port, LIVE);
    socket?.pause();
    h.live.accepted[0]?.socket.close(4408);
    expect((await upgrade(h.server.port, LIVE)).status).toBe(101);
    socket?.terminate();
  });
});

describe("req-001-server-stop", () => {
  it("closes the live sockets with 1012, and stops listening", async () => {
    const h = await startHarness();
    const { socket } = await upgrade(h.server.port, LIVE);
    const { port } = h.server;
    const code = closeCode(socket!);
    await h.close();
    expect(await code).toBe(1012);
    expect(h.live.closed).toBe(1);
    await expect(fetch(`http://127.0.0.1:${port}/healthz`)).rejects.toThrow();
  });

  it("ends a socket that never answers the close", async () => {
    const h = await startHarness();
    const { socket } = await upgrade(h.server.port, LIVE);
    // A paused client reads no close frame, so it never answers.
    socket?.pause();
    const started = Date.now();
    await h.close();
    expect(Date.now() - started).toBeLessThan(2_000);
    socket?.terminate();
  });

  it("fails to listen on a port that is taken", async () => {
    const h = await startHarness();
    try {
      await expect(startHarness({ port: h.server.port })).rejects.toMatchObject({ code: "EADDRINUSE" });
    } finally {
      await h.close();
    }
  });

  it("has no port before it listens", async () => {
    const h = await startHarness();
    await h.close();
    expect(() => h.server.port).toThrow("not listening");
  });

  /** Asks for a refused upgrade, and keeps its own side open after the answer. */
  async function clingingClient(port: number) {
    const socket = connect({ port, host: "127.0.0.1", allowHalfOpen: true });
    socket.on("error", () => undefined);
    let text = "";
    socket.on("data", (chunk: Buffer) => (text += String(chunk)));
    socket.write("GET /none HTTP/1.1\r\nHost: x\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n");
    await once(socket, "end");
    return { socket, answer: text };
  }

  it("ends a refused client that keeps its side open", async () => {
    const h = await startHarness();
    const { socket, answer } = await clingingClient(h.server.port);
    try {
      expect(answer).toContain('{"error":"not-found"}');
      await vi.waitFor(() => {
        // A write to an ended connection comes back as a reset.
        socket.write("x");
        expect(socket.destroyed).toBe(true);
      });
    } finally {
      socket.destroy();
      await h.close();
    }
  });

  it("stops while a client holds an idle or a half-sent request", async () => {
    const h = await startHarness();
    const clients = [await clingingClient(h.server.port)].map(({ socket }) => socket);
    for (const text of ["", "POST /api/v1/me HTTP/1.1\r\n"]) {
      const socket = connect({ port: h.server.port, host: "127.0.0.1", allowHalfOpen: true });
      socket.on("error", () => undefined);
      await once(socket, "connect");
      socket.write(text);
      clients.push(socket);
    }
    const stopped = await Promise.race([h.close().then(() => true), wait(2_000, false)]);
    for (const socket of clients) socket.destroy();
    expect(stopped).toBe(true);
  });
});
