import { createNote, listNotes } from "board-model";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createMemoryMembership, type MembershipStore } from "../src/membership.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { visitBoard } from "./board-visit.ts";

const harnesses: AgentHarness[] = [];
const cleanups: Array<() => void> = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  for (const harness of harnesses.splice(0)) await harness.close();
});

async function start(options: Parameters<typeof startAgentHarness>[0] = {}): Promise<AgentHarness> {
  const harness = await startAgentHarness(options);
  harnesses.push(harness);
  return harness;
}

async function visit(h: AgentHarness, board: string, token: string) {
  const page = await visitBoard(h, board, token);
  cleanups.push(() => page.leave());
  return page;
}

describe("req-001-board-access: only members open a board", () => {
  it("AC-1 and AC-2: the first person owns the board, and a stranger gets no note", async () => {
    const h = await start();
    const [ada, grace] = [await h.issuer.token("ada"), await h.issuer.token("grace")];
    const page = await visit(h, "alpha", ada);
    createNote(page.doc, { x: 0, y: 0, text: "private" });
    expect(await h.members.role("board:alpha", "ada")).toBe("owner");

    await expect(visitBoard(h, "alpha", grace)).rejects.toThrow("not-a-member");
    await h.admit(grace);
    const joined = await visit(h, "alpha", grace);
    expect(listNotes(joined.doc)[0]?.text).toBe("private");
  });

  it("AC-1: two people who open a board at once leave one owner", async () => {
    const h = await start();
    const visits = await Promise.allSettled(
      ["ada", "grace"].map(async (name) => visit(h, "alpha", await h.issuer.token(name))),
    );
    expect(visits.map((result) => result.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect(await h.members.list("board:alpha")).toHaveLength(1);
  });

  it("an account at its board limit gets too-many-boards", async () => {
    const members: MembershipStore = { ...createMemoryMembership(), open: () => Promise.resolve("too-many-boards") };
    const h = await start({ members });
    await expect(visitBoard(h, "alpha", await h.issuer.token("ada"))).rejects.toThrow("too-many-boards");
  });

  it("AC-3: a store that fails refuses with auth-unavailable", async () => {
    const members: MembershipStore = { ...createMemoryMembership(), open: () => Promise.reject(new Error("database down")) };
    const h = await start({ members });
    await expect(visitBoard(h, "alpha", await h.issuer.token("ada"))).rejects.toThrow("auth-unavailable");
  });

  it("a removal while a person joins closes the connection once it joins", async () => {
    const memory = createMemoryMembership();
    // The first check passes, and the removal lands straight after it.
    const members: MembershipStore = { ...memory, open: () => Promise.resolve("member") };
    const h = await start({ members });
    const page = await visit(h, "alpha", await h.issuer.token("grace"));
    await vi.waitFor(() => expect(page.closed()).toMatch(/:not-a-member$/), { timeout: 1500 });
  });

  it("a second check that can't run closes the connection as an outage", async () => {
    const members: MembershipStore = {
      ...createMemoryMembership(),
      open: () => Promise.resolve("member"),
      memberOf: () => Promise.reject(new Error("database down")),
    };
    const h = await start({ members });
    const page = await visit(h, "alpha", await h.issuer.token("grace"));
    await vi.waitFor(() => expect(page.closed()).toMatch(/:auth-unavailable$/), { timeout: 1500 });
  });

  it("one failed second check keeps the member on the board", async () => {
    const memory = createMemoryMembership();
    let checks = 0;
    const members: MembershipStore = {
      ...memory,
      memberOf: (...args) => (++checks === 1 ? Promise.reject(new Error("pool timeout")) : memory.memberOf(...args)),
    };
    const h = await start({ members });
    const page = await visit(h, "alpha", await h.issuer.token("ada"));
    await vi.waitFor(() => expect(checks).toBe(2), { timeout: 1500 });
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(page.closed()).toBe("");
  });

  it("with auth off, no board records a member", async () => {
    const h = await start({ auth: { disabled: true } });
    await visit(h, "alpha", "");
    await visit(h, "alpha", "");
    expect(await h.members.list("board:alpha")).toEqual([]);
  });

  it("a renewed token checks membership again", async () => {
    const memory = createMemoryMembership();
    let removed = false;
    const members: MembershipStore = {
      ...memory,
      open: (board, person) => (removed ? Promise.resolve("not-a-member") : memory.open(board, person)),
    };
    const h = await start({ members });
    const page = await visit(h, "alpha", await h.issuer.token("ada"));
    removed = true;
    await page.renew(await h.issuer.token("ada", "10m"));
    await vi.waitFor(() => expect(page.closed()).toMatch(/:not-a-member$/), { timeout: 1500 });
  });
});
