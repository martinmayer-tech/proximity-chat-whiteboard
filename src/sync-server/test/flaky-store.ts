import { createMemoryMembership, type MembershipStore } from "../src/membership.ts";
import type { BoardStore } from "../src/storage.ts";
import { createMemoryTokenStore, type AgentTokenStore } from "../src/token-store.ts";

/** A board store that fails on demand, as PostgreSQL does in an outage. */
export interface FlakyStore {
  store: BoardStore;
  states: Map<string, Uint8Array>;
  setFailing(failing: boolean): void;
}

/** Wraps a store call so it throws while the store fails. */
function guardWith(failing: () => boolean) {
  return <A extends unknown[], R>(call: (...args: A) => Promise<R>) =>
    async (...args: A): Promise<R> => {
      if (failing()) throw new Error("database down");
      return call(...args);
    };
}

function flakyMembers(members: MembershipStore, failing: () => boolean): MembershipStore {
  const guard = guardWith(failing);
  return {
    open: guard((...args: Parameters<MembershipStore["open"]>) => members.open(...args)),
    role: guard((...args: Parameters<MembershipStore["role"]>) => members.role(...args)),
    memberOf: guard((...args: Parameters<MembershipStore["memberOf"]>) => members.memberOf(...args)),
    list: guard((...args: Parameters<MembershipStore["list"]>) => members.list(...args)),
    remove: guard((...args: Parameters<MembershipStore["remove"]>) => members.remove(...args)),
    createInvite: guard((...args: Parameters<MembershipStore["createInvite"]>) => members.createInvite(...args)),
    cancelInvites: guard((...args: Parameters<MembershipStore["cancelInvites"]>) => members.cancelInvites(...args)),
    acceptInvite: guard((...args: Parameters<MembershipStore["acceptInvite"]>) => members.acceptInvite(...args)),
  };
}

function flakyTokens(tokens: AgentTokenStore, failing: () => boolean): AgentTokenStore {
  const guard = guardWith(failing);
  return {
    create: guard((...args: Parameters<AgentTokenStore["create"]>) => tokens.create(...args)),
    createUnderCap: guard((...args: Parameters<AgentTokenStore["createUnderCap"]>) => tokens.createUnderCap(...args)),
    list: guard((...args: Parameters<AgentTokenStore["list"]>) => tokens.list(...args)),
    get: guard((...args: Parameters<AgentTokenStore["get"]>) => tokens.get(...args)),
    revoke: guard((...args: Parameters<AgentTokenStore["revoke"]>) => tokens.revoke(...args)),
    countLive: guard((...args: Parameters<AgentTokenStore["countLive"]>) => tokens.countLive(...args)),
  };
}

export function createFlakyStore(): FlakyStore {
  const states = new Map<string, Uint8Array>();
  let failing = false;
  return {
    states,
    setFailing: (value) => (failing = value),
    store: {
      fetch(name) {
        if (failing) return Promise.reject(new Error("database down"));
        return Promise.resolve(states.get(name) ?? null);
      },
      store(name, state) {
        if (failing) return Promise.reject(new Error("database down"));
        states.set(name, state);
        return Promise.resolve();
      },
      agentTokens: flakyTokens(createMemoryTokenStore(), () => failing),
      members: flakyMembers(createMemoryMembership(), () => failing),
      async close() {},
    },
  };
}

/** Collects log lines as parsed JSON. */
export function logLines(): { stream: { write(line: string): void }; lines: Array<Record<string, unknown>> } {
  const lines: Array<Record<string, unknown>> = [];
  return { lines, stream: { write: (line) => lines.push(JSON.parse(line) as Record<string, unknown>) } };
}
