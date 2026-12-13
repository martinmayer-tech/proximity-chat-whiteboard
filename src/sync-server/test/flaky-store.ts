import type { BoardStore } from "../src/storage.ts";
import { createMemoryTokenStore } from "../src/token-store.ts";

/** A board store that fails on demand, as PostgreSQL does in an outage. */
export interface FlakyStore {
  store: BoardStore;
  states: Map<string, Uint8Array>;
  setFailing(failing: boolean): void;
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
      agentTokens: createMemoryTokenStore(),
      async close() {},
    },
  };
}

/** Collects log lines as parsed JSON. */
export function logLines(): { stream: { write(line: string): void }; lines: Array<Record<string, unknown>> } {
  const lines: Array<Record<string, unknown>> = [];
  return { lines, stream: { write: (line) => lines.push(JSON.parse(line) as Record<string, unknown>) } };
}
