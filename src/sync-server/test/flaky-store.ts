import type { BoardStore } from "../src/storage.ts";
import { createMemoryTokenStore, type AgentTokenStore } from "../src/token-store.ts";

/** A board store that fails on demand, as PostgreSQL does in an outage. */
export interface FlakyStore {
  store: BoardStore;
  states: Map<string, Uint8Array>;
  setFailing(failing: boolean): void;
}

/** Wraps each token store call so it throws while the store fails. */
function flakyTokens(tokens: AgentTokenStore, failing: () => boolean): AgentTokenStore {
  const guard =
    <A extends unknown[], R>(call: (...args: A) => Promise<R>) =>
    async (...args: A): Promise<R> => {
      if (failing()) throw new Error("database down");
      return call(...args);
    };
  return {
    create: guard(tokens.create),
    createUnderCap: guard(tokens.createUnderCap),
    list: guard(tokens.list),
    get: guard(tokens.get),
    revoke: guard(tokens.revoke),
    countLive: guard(tokens.countLive),
  };
}

export function createFlakyStore(): FlakyStore {
  const states = new Map<string, Uint8Array>();
  let failing = false;
  return {
    states,
    setFailing: (value) => (failing = value),
    store: {
      async fetch(name) {
        if (failing) throw new Error("database down");
        return states.get(name) ?? null;
      },
      async store(name, state) {
        if (failing) throw new Error("database down");
        states.set(name, state);
      },
      agentTokens: flakyTokens(createMemoryTokenStore(), () => failing),
      async close() {},
    },
  };
}

/** Collects log lines as parsed JSON. */
export function logLines(): { stream: { write(line: string): void }; lines: Array<Record<string, unknown>> } {
  const lines: Array<Record<string, unknown>> = [];
  return { lines, stream: { write: (line) => lines.push(JSON.parse(line) as Record<string, unknown>) } };
}
