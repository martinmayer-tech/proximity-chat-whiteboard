import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes } from "board-model";
import pino from "pino";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import * as Y from "yjs";
import { createMemoryMembership } from "../src/membership.ts";
import { createSyncServer, type SyncServer } from "../src/server.ts";
import { admit } from "./admit.ts";
import { startPersonIssuer, testSecret, type PersonIssuer } from "./person-tokens.ts";

const silent = pino({ level: "silent" });
let issuer: PersonIssuer;
let server: SyncServer;
const cleanups: Array<() => void | Promise<void>> = [];

beforeAll(async () => {
  issuer = await startPersonIssuer();
});

afterAll(() => issuer.close());

afterEach(async () => {
  while (cleanups.length) await cleanups.pop()?.();
});

let members = createMemoryMembership();

async function startServer(): Promise<void> {
  members = createMemoryMembership();
  server = createSyncServer({ port: 0, members, logger: silent, auth: issuer.settings, agentTokenSecret: testSecret() });
  await server.listen();
  cleanups.push(async () => {
    await server.destroy();
  });
}

function routes(): string {
  return `http://127.0.0.1:${server.port}/api/v1/agent-tokens`;
}

async function issue(person: string, access: "read" | "write"): Promise<{ id: string; token: string }> {
  await admit(members, person);
  const response = await fetch(routes(), {
    method: "POST",
    headers: { Authorization: `Bearer ${person}`, "Content-Type": "application/json" },
    body: JSON.stringify({ name: "agent", boards: ["alpha"], access }),
  });
  expect(response.status).toBe(201);
  return (await response.json()) as { id: string; token: string };
}

interface Client {
  doc: Y.Doc;
  outcome: Promise<string>;
  closeReasons: string[];
}

function connect(name: string, token: string): Client {
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${server.port}`, WebSocketPolyfill: WebSocket });
  const doc = new Y.Doc();
  const closeReasons: string[] = [];
  let provider: HocuspocusProvider | undefined;
  const outcome = new Promise<string>((resolve) => {
    provider = new HocuspocusProvider({
      name,
      document: doc,
      websocketProvider: websocket,
      token,
      onSynced: () => resolve("synced"),
      onAuthenticationFailed: ({ reason }) => resolve(reason),
      // Hocuspocus 4 closes one document, not the shared socket, so the reason arrives here.
      onClose: ({ event }) => void closeReasons.push(event.reason),
    });
    provider.attach();
  });
  cleanups.push(() => {
    provider?.destroy();
    websocket.destroy();
  });
  return { doc, outcome, closeReasons };
}

async function waitFor(check: () => boolean, ms: number): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return true;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  return check();
}

describe("req-004-agent-connections: agent tokens on the WebSocket", () => {
  it("AC-1: a write token edits its board and nothing else", async () => {
    await startServer();
    const ada = await issuer.token("user-ada");
    const { token } = await issue(ada, "write");
    const person = connect("board:alpha", ada);
    const agent = connect("board:alpha", token);
    expect(await person.outcome).toBe("synced");
    expect(await agent.outcome).toBe("synced");

    createNote(agent.doc, { text: "from the agent", x: 0, y: 0 });
    expect(await waitFor(() => listNotes(person.doc).some((note) => note.text === "from the agent"), 2000)).toBe(true);

    expect(await connect("board:beta", token).outcome).toBe("unauthorised");
  });

  it("AC-2: a read token reads the board but can't change it", async () => {
    await startServer();
    const ada = await issuer.token("user-ada");
    const { token } = await issue(ada, "read");
    const person = connect("board:alpha", ada);
    expect(await person.outcome).toBe("synced");
    createNote(person.doc, { text: "from the person", x: 0, y: 0 });

    const agent = connect("board:alpha", token);
    expect(await agent.outcome).toBe("synced");
    expect(await waitFor(() => listNotes(agent.doc).some((note) => note.text === "from the person"), 2000)).toBe(true);

    createNote(agent.doc, { text: "from the agent", x: 0, y: 0 });
    const reached = await waitFor(() => listNotes(person.doc).some((note) => note.text === "from the agent"), 1000);
    expect(reached).toBe(false);
  });

  it("AC-3 and NFR-001: a revoke closes the agent's connection within 1 second and refuses the next", async () => {
    await startServer();
    const ada = await issuer.token("user-ada");
    const { id, token } = await issue(ada, "write");
    const agent = connect("board:alpha", token);
    expect(await agent.outcome).toBe("synced");

    const started = Date.now();
    const revoked = await fetch(`${routes()}/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${ada}` } });
    expect(revoked.status).toBe(204);
    expect(await waitFor(() => agent.closeReasons.includes("token-revoked"), 1000)).toBe(true);
    console.log(`revoke to close: ${Date.now() - started} ms`);

    expect(await connect("board:alpha", token).outcome).toBe("unauthorised");
  });
});
