import { describe, expect, it } from "vitest";
import { clearOfflineCopies, offlineCopyName, type CopyStore } from "./offline-copy.ts";

/** A fake IndexedDB factory that holds database names only. */
function fakeStore(names: string[], listable = true): CopyStore & { names: Set<string> } {
  const held = new Set(names);
  return {
    names: held,
    ...(listable ? { databases: () => Promise.resolve([...held].map((name) => ({ name }))) } : {}),
    deleteDatabase: (name: string) => {
      held.delete(name);
      const request = { onsuccess: null as null | (() => void), onerror: null as null | (() => void), onblocked: null as null | (() => void) };
      queueMicrotask(() => request.onsuccess?.());
      return request;
    },
  };
}

describe("req-002-sign-out-clear: sign-out deletes the account's offline copies", () => {
  it("AC-1: sign-out deletes own and old copies", async () => {
    const store = fakeStore([offlineCopyName("team", "a"), offlineCopyName("other", "a"), offlineCopyName("team", "b"), "team"]);
    await clearOfflineCopies("a", "team", store);
    expect([...store.names]).toEqual([offlineCopyName("team", "b")]);
  });

  it("AC-2: no database list still clears", async () => {
    const store = fakeStore([offlineCopyName("team", "a"), offlineCopyName("team", "b")], false);
    await clearOfflineCopies("a", "team", store);
    expect([...store.names]).toEqual([offlineCopyName("team", "b")]);
  });
});
