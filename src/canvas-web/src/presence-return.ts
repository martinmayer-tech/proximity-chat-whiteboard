/** The awareness calls that a presence restore needs. */
export interface LocalPresence {
  getLocalState(): Record<string, unknown> | null;
  setLocalState(state: Record<string, unknown> | null): void;
}

/** True for a `pageshow` that brings the page back from the back-forward cache. */
export function isCacheReturn(event: Event): boolean {
  return (event as Event & { persisted?: boolean }).persisted === true;
}

/**
 * Gives a page an empty presence again if its `pagehide` removed it. Field writes do nothing
 * while the local state is null, so the cursor and voice need this to publish (ADR-0032).
 */
export function restoreEmptyPresence(awareness: LocalPresence): void {
  if (awareness.getLocalState() === null) awareness.setLocalState({ cursor: null, voice: null });
}

/** Restores the presence on each return from the cache. Returns a function that stops listening. */
export function restorePresenceOnReturn(awareness: LocalPresence, page: EventTarget): () => void {
  const onShow = (event: Event) => {
    if (isCacheReturn(event)) restoreEmptyPresence(awareness);
  };
  page.addEventListener("pageshow", onShow);
  return () => page.removeEventListener("pageshow", onShow);
}
