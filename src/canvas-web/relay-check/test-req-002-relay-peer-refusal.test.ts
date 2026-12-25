import { afterEach, describe, expect, it } from "vitest";
import { restCredential, tcpTransport, TurnSession, udpTransport } from "./turn-client.ts";

// Runs against the CI relay, which loads deploy/turn/peer-limits.conf and opens only 127.0.0.1 (ADR-0089).
const host = process.env.TURN_HOST ?? "127.0.0.1";
const port = Number(process.env.TURN_PORT ?? 3478);
const secret = process.env.TURN_SECRET;
if (!secret) throw new Error("TURN_SECRET must hold the relay's shared secret");
const { username, password } = restCredential(secret, "relay-check");

/** One address from each private, shared, link-local, and container range. */
const REFUSED_PEERS = ["10.0.0.1", "100.64.0.1", "169.254.169.254", "172.17.0.1", "192.168.1.1", "0.0.0.1"];

let session: TurnSession | undefined;

afterEach(() => {
  session?.close();
  session = undefined;
});

describe("req-002-relay-peer-refusal: the running relay refuses special-use peers", () => {
  it("AC-1: a permission for a private or metadata address gets 403", async () => {
    session = new TurnSession(udpTransport(host, port), username, password);
    expect((await session.allocate()).error).toBeUndefined();
    for (const peer of REFUSED_PEERS) expect({ peer, error: (await session.permit(peer)).error }).toEqual({ peer, error: 403 });
  });

  it("AC-1: the relay still grants the one address CI allows", async () => {
    session = new TurnSession(udpTransport(host, port), username, password);
    expect((await session.allocate()).error).toBeUndefined();
    expect((await session.permit("127.0.0.1")).error).toBeUndefined();
  });

  it("AC-2: a TCP relay allocation gets an error", async () => {
    session = new TurnSession(await tcpTransport(host, port), username, password);
    const error = (await session.allocate(6)).error;
    expect(error).toBeGreaterThanOrEqual(400);
  });
});
