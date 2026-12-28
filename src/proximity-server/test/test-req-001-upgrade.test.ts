import { connect } from "node:net";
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
});
