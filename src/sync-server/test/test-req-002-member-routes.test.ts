import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import WebSocket from "ws";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_OPEN_INVITES } from "../src/membership.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { visitBoard, type BoardVisit } from "./board-visit.ts";
import { createFlakyStore, logLines } from "./flaky-store.ts";
import { openStream } from "./stream-client.ts";
import pino from "pino";

const PAGE = "http://localhost:5173";
let h: AgentHarness;
const visits: BoardVisit[] = [];
afterEach(async () => {
  for (const visit of visits.splice(0)) visit.leave();
  await h.close();
});

async function visit(board: string, token: string): Promise<BoardVisit> {
  const page = await visitBoard(h, board, token);
  visits.push(page);
  return page;
}

function call(method: string, path: string, token?: string, body?: unknown, headers: Record<string, string> = {}): Promise<Response> {
  return fetch(`${h.base}/api/v1/boards/${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function answer(response: Promise<Response>): Promise<string> {
  const got = await response;
  const body = (await got.json()) as { error?: string };
  return `${got.status} ${body.error ?? ""}`;
}

/** Ada owns alpha. */
async function start(options: Parameters<typeof startAgentHarness>[0] = {}): Promise<{ ada: string; grace: string; alan: string }> {
  h = await startAgentHarness(options);
  const [ada, grace, alan] = [await h.issuer.token("ada"), await h.issuer.token("grace"), await h.issuer.token("alan")];
  await h.admit(ada);
  return { ada, grace, alan };
}

async function newInvite(owner: string): Promise<string> {
  const made = await call("POST", "alpha/invites", owner);
  expect(made.status).toBe(201);
  expect(made.headers.get("cache-control")).toBe("no-store");
  const { code, expiresAt } = (await made.json()) as { code: string; expiresAt: string };
  expect(code).toMatch(/^[A-Za-z0-9_-]{43}$/);
  const days = (Date.parse(expiresAt) - Date.now()) / 86_400_000;
  expect(days).toBeGreaterThan(6.9);
  expect(days).toBeLessThanOrEqual(7);
  return code;
}

describe("req-002-invites-and-members: the owner decides who joins", () => {
  it("AC-1: an invite admits one person, who then opens the board", async () => {
    const { ada, grace, alan } = await start();
    const invite = await newInvite(ada);
    const joined = await call("POST", "alpha/members", grace, { invite });
    expect(joined.status).toBe(200);
    expect(await joined.json()).toEqual({ role: "member" });
    expect(await answer(call("POST", "alpha/members", alan, { invite }))).toBe("403 invite-invalid");

    await visit("alpha", grace);
    await expect(visitBoard(h, "alpha", alan)).rejects.toThrow("not-a-member");
    const listed = (await (await call("GET", "alpha/members", grace)).json()) as { role: string; members: Record<string, unknown>[] };
    expect(listed.role).toBe("member");
    expect(listed.members).toEqual([
      { userId: "ada", name: "ada", role: "owner", addedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/) as string },
      { userId: "grace", name: "grace", role: "member", addedAt: expect.any(String) as string },
    ]);
  });

  it("AC-2: only the owner invites, cancels, and removes, and a stranger learns nothing", async () => {
    const { ada, grace, alan } = await start();
    await h.admit(grace);
    for (const [method, path] of [["POST", "alpha/invites"], ["DELETE", "alpha/invites"], ["DELETE", "alpha/members/ada"], ["DELETE", "alpha/members/grace"]] as const) {
      expect(await answer(call(method, path, grace))).toBe("403 not-owner");
      expect(await answer(call(method, path, alan))).toBe("403 not-a-member");
    }
    expect(await answer(call("GET", "alpha/members", alan))).toBe("403 not-a-member");
    // A board with no member answers the same, and stays free.
    expect(await answer(call("GET", "free/members", alan))).toBe("403 not-a-member");
    expect(await h.members.list("board:free")).toEqual([]);
    expect(await answer(call("DELETE", "alpha/members/ada", ada))).toBe("409 owner-stays");
    expect(await answer(call("DELETE", "alpha/members/alan", ada))).toBe("404 not-found");
  });

  it("AC-3: a removal closes the person's page, agent socket, and stream on that board only", async () => {
    const { ada, grace } = await start();
    await h.admit(grace);
    await h.admit(grace, "beta");
    const { token } = await h.issue(grace, "write", ["alpha", "beta"]);
    const own = await visit("alpha", ada);
    const page = await visit("alpha", grace);
    const agent = await visit("alpha", token);
    const stream = openStream(h, token);
    await stream.opened;
    const other = [await visit("beta", grace), await visit("beta", token)];

    expect((await call("DELETE", "alpha/members/grace", ada)).status).toBe(204);
    await vi.waitFor(() => expect([page.closed(), agent.closed()]).toEqual([expect.stringMatching(/:not-a-member$/), expect.stringMatching(/:not-a-member$/)]), { timeout: 1500 });
    expect(await stream.closed).toEqual({ code: 4403, reason: "not-a-member" });
    expect([own, ...other].map((visit) => visit.closed())).toEqual(["", "", ""]);
    await expect(visitBoard(h, "alpha", grace)).rejects.toThrow("not-a-member");
  });

  it("AC-3: an agent socket that holds two boards keeps the other one", async () => {
    const { ada, grace } = await start();
    await h.admit(grace);
    await h.admit(grace, "beta");
    const { token } = await h.issue(grace, "write", ["alpha", "beta"]);
    const websocketProvider = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${h.server.port}`, WebSocketPolyfill: WebSocket });
    const closes: string[] = [];
    const synced: string[] = [];
    const providers = ["alpha", "beta"].map((board) => {
      const provider = new HocuspocusProvider({
        name: `board:${board}`,
        websocketProvider,
        token,
        onSynced: () => void synced.push(board),
        onClose: ({ event }) => void closes.push(`${board}:${event.reason}`),
      });
      provider.attach();
      return provider;
    });
    try {
      await vi.waitFor(() => expect(synced.sort()).toEqual(["alpha", "beta"]), { timeout: 1500 });
      expect((await call("DELETE", "alpha/members/grace", ada)).status).toBe(204);
      await vi.waitFor(() => expect(closes).toContain("alpha:not-a-member"), { timeout: 1500 });
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(closes).toEqual(["alpha:not-a-member"]);
    } finally {
      for (const provider of providers) provider.destroy();
      websocketProvider.destroy();
    }
  });

  it("an account id with reserved characters can be removed", async () => {
    const { ada } = await start();
    const odd = await h.issuer.token("auth0|x/y z");
    await h.admit(odd);
    expect((await call("DELETE", `alpha/members/${encodeURIComponent("auth0|x/y z")}`, ada)).status).toBe(204);
    expect(await h.members.role("board:alpha", "auth0|x/y z")).toBeNull();
    expect(await answer(call("DELETE", "alpha/members/%E0%A4%A", ada))).toBe("404 not-found");
  });

  it("a cancel voids the open invites, and the cap answers 409", async () => {
    const { ada, grace } = await start();
    const invite = await newInvite(ada);
    for (let i = 1; i < MAX_OPEN_INVITES; i += 1) await newInvite(ada);
    expect(await answer(call("POST", "alpha/invites", ada))).toBe("409 too-many-invites");
    expect((await call("DELETE", "alpha/invites", ada)).status).toBe(204);
    expect(await answer(call("POST", "alpha/members", grace, { invite }))).toBe("403 invite-invalid");
    await newInvite(ada);
  });

  it("a full board answers 409 board-full", async () => {
    const { ada, grace } = await start();
    const invite = await newInvite(ada);
    vi.spyOn(h.members, "acceptInvite").mockResolvedValue("board-full");
    expect(await answer(call("POST", "alpha/members", grace, { invite }))).toBe("409 board-full");
  });

  it("refuses bad callers, bodies, methods, and paths", async () => {
    const { ada, grace } = await start();
    const { token } = await h.issue(ada, "write");
    expect(await answer(call("GET", "alpha/members"))).toBe("401 unauthorised");
    expect(await answer(call("GET", "alpha/members", token))).toBe("401 unauthorised");
    expect(await answer(call("GET", "alpha/members", "nonsense"))).toBe("401 unauthorised");
    for (const body of [{}, { invite: "short" }, { invite: "x".repeat(44) }, { invite: "x".repeat(43), more: 1 }]) {
      expect(await answer(call("POST", "alpha/members", grace, body))).toBe("400 invalid-request");
    }
    expect(await answer(call("POST", "alpha/members", grace))).toBe("415 unsupported-media-type");
    expect(await answer(call("POST", "alpha/members", grace, { invite: "x".repeat(5000) }))).toBe("413 body-too-large");
    for (const [method, path] of [["PUT", "alpha/members"], ["GET", "alpha/invites"], ["GET", "alpha/members/ada"]] as const) {
      expect(await answer(call(method, path, ada))).toBe("405 method-not-allowed");
    }
    for (const path of ["alpha/invites/x", "alpha/members/", "Alpha/members"]) expect(await answer(call("GET", path, ada))).toBe("404 not-found");
  });

  it("an allowed page may call the routes, and another origin may not", async () => {
    const { ada } = await start();
    const preflight = await call("OPTIONS", "alpha/members/ada", undefined, undefined, { Origin: PAGE });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe(PAGE);
    expect(preflight.headers.get("access-control-allow-methods")).toBe("GET, POST, DELETE");
    expect(preflight.headers.get("access-control-allow-headers")).toBe("authorization, content-type");
    expect((await call("GET", "alpha/members", ada, undefined, { Origin: PAGE })).headers.get("access-control-allow-origin")).toBe(PAGE);
    expect(await answer(call("GET", "alpha/members", ada, undefined, { Origin: "https://evil.example" }))).toBe("403 origin-not-allowed");
  });

  it("answers 503 with auth off, and for a store that fails", async () => {
    await start({ auth: { disabled: true } });
    expect(await answer(call("GET", "alpha/members"))).toBe("503 membership-off");
    await h.close();
    const flaky = createFlakyStore();
    const { ada } = await start({ store: flaky.store });
    flaky.setFailing(true);
    expect(await answer(call("GET", "alpha/members", ada))).toBe("503 auth-unavailable");
    flaky.setFailing(false);
  });

  it("the log names the action and never the code", async () => {
    const { stream, lines } = logLines();
    const { ada, grace } = await start({ logger: pino({ level: "info" }, stream) });
    const invite = await newInvite(ada);
    await call("POST", "alpha/members", grace, { invite });
    await call("DELETE", "alpha/members/grace", ada);
    await call("DELETE", "alpha/invites", ada);
    const actions = lines.filter((line) => line.msg === "board members").map((line) => line.action);
    expect(actions).toEqual(["invite", "join", "remove", "cancel-invites"]);
    expect(JSON.stringify(lines)).not.toContain(invite);
  });
});
