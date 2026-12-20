import { EventEmitter } from "node:events";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import { describe, expect, it, vi } from "vitest";
import { run } from "../src/main.ts";

const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.c2lnbmF0dXJlLXBhcnQ";
const GOOD_ENV = { AGENT_TOKEN: TOKEN, BOARD_API_URL: "http://127.0.0.1:9/api/v1" };

function harness(env: Record<string, string | undefined>, transport?: Transport) {
  const [serverSide] = InMemoryTransport.createLinkedPair();
  const stdin = new EventEmitter();
  let stderr = "";
  const exit = vi.fn<(code: number) => void>();
  const deps = {
    env,
    stdin,
    stderr: { write: (s: string) => (stderr += s) },
    stdout: { write: (_s: string, cb: () => void) => cb() },
    transport: transport ?? serverSide,
    exit,
    fetch: vi.fn<typeof fetch>(),
  };
  return { deps, stdin, exit, stderr: () => stderr };
}

describe("req-002-startup-tests:", () => {
  it("AC-2: a bad token exits 1 with the config message and never the token value", async () => {
    const bad = `${TOKEN}!`;
    const h = harness({ ...GOOD_ENV, AGENT_TOKEN: bad });
    await run(h.deps);
    expect(h.exit).toHaveBeenCalledWith(1);
    expect(h.stderr()).toContain("agent-mcp: AGENT_TOKEN must hold an agent token");
    expect(h.stderr()).not.toContain(bad);
    expect(h.stderr()).not.toContain(TOKEN);
  });

  it("AC-2: a failure that is not a config error logs failed to start and exits 1", async () => {
    const broken: Transport = {
      start: () => Promise.reject(new Error(`boom ${TOKEN}`)),
      send: () => Promise.resolve(),
      close: () => Promise.resolve(),
    };
    const h = harness(GOOD_ENV, broken);
    await run(h.deps);
    expect(h.exit).toHaveBeenCalledWith(1);
    expect(h.stderr()).toBe("agent-mcp: failed to start\n");
  });

  it("AC-3: the ready line names only the origin", async () => {
    const h = harness(GOOD_ENV);
    await run(h.deps);
    expect(h.stderr()).toBe("agent-mcp: ready, board API at http://127.0.0.1:9\n");
    expect(h.exit).not.toHaveBeenCalled();
  });

  it("AC-3: stdin end closes the server and exits 0", async () => {
    const h = harness(GOOD_ENV);
    const close = vi.spyOn(h.deps.transport, "close");
    await run(h.deps);
    h.stdin.emit("end");
    await vi.waitFor(() => expect(h.exit).toHaveBeenCalledWith(0));
    expect(close).toHaveBeenCalled();
  });
});
