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
