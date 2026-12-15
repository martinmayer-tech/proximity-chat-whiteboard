/** The prefix of each account's offline copy name (ADR-0049). */
export const OFFLINE_PREFIX = "offline:";

/**
 * Names the IndexedDB offline copy of one board for one account (ADR-0049).
 * The subject is URI-encoded, so no subject can take another subject's prefix.
 * With sign-in off there is no subject, and the copy keeps the board name (ADR-0006).
 */
export function offlineCopyName(boardName: string, subject?: string): string {
  if (subject === undefined) return boardName;
  return `${OFFLINE_PREFIX}${encodeURIComponent(subject)}:${boardName}`;
}

/** The part of `IDBFactory` that the sign-out clear uses. `databases` is missing in some browsers. */
export interface CopyStore {
  databases?: () => Promise<{ name?: string }[]>;
  deleteDatabase: (name: string) => { onsuccess: unknown; onerror: unknown; onblocked: unknown };
}

/** Deletes one database. A delete that an open copy blocks still runs once the page closes it. */
function deleteCopy(store: CopyStore, name: string): Promise<void> {
  return new Promise((resolve) => {
    const request = store.deleteDatabase(name) as { onsuccess: unknown; onerror: unknown; onblocked: unknown };
    request.onsuccess = request.onerror = request.onblocked = () => resolve();
  });
}

/**
 * Deletes the subject's offline copies and copies from earlier versions, whose names lack the
 * prefix, before sign-out (ADR-0049). Other accounts' copies stay. Without a database list,
 * it deletes the subject's copy of the open board.
 */
export async function clearOfflineCopies(subject: string, boardName: string, store: CopyStore): Promise<void> {
  const own = offlineCopyName("", subject);
  let names = [offlineCopyName(boardName, subject)];
  if (store.databases) {
    try {
      const all = (await store.databases()).map((db) => db.name ?? "");
      names = all.filter((name) => name !== "" && (name.startsWith(own) || !name.startsWith(OFFLINE_PREFIX)));
    } catch {
      // Keep the open board's copy as the fallback.
    }
  }
  await Promise.all(names.map((name) => deleteCopy(store, name)));
}
