export const DEFAULT_BOARD_NAME = "board:lobby";

const BOARD_ID_PATTERN = /^[a-z0-9-]{1,64}$/;
/** An invite link is `#{board}?invite={code}`. Servers never see a fragment, so no log holds the code (ADR-0093). */
const INVITE_HASH = /^#([^?]+)\?invite=([A-Za-z0-9_-]{43})$/;

/** Maps a location hash such as `#team-a` to a Board name such as `board:team-a`. An invite after it doesn't count. */
export function boardNameFromHash(hash: string): string {
  const id = hash.replace(/^#/, "").replace(/\?.*$/, "").toLowerCase();
  return BOARD_ID_PATTERN.test(id) ? `board:${id}` : DEFAULT_BOARD_NAME;
}

/** The invite code of a location hash, or null when it holds no whole code for a valid board. */
export function inviteFromHash(hash: string): string | null {
  const match = INVITE_HASH.exec(hash);
  return match?.[1] && match[2] && BOARD_ID_PATTERN.test(match[1].toLowerCase()) ? match[2] : null;
}

/** The link that an owner sends. `pageUrl` is the address of the open page. */
export function inviteLink(pageUrl: string, boardName: string, code: string): string {
  const { origin, pathname } = new URL(pageUrl);
  return `${origin}${pathname}#${boardIdOf(boardName)}?invite=${code}`;
}

/** The hash of a new board. Its name is random, so nobody else opens it first. */
export function newBoardHash(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return `#board-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

/** The board id inside a Board name, as the agent token API takes it: `board:team-a` gives `team-a` (ADR-0063). */
export function boardIdOf(boardName: string): string {
  return boardName.replace(/^board:/, "");
}
