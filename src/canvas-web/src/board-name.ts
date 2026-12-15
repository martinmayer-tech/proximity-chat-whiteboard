export const DEFAULT_BOARD_NAME = "board:lobby";

const BOARD_ID_PATTERN = /^[a-z0-9-]{1,64}$/;

/** Maps a location hash such as `#team-a` to a Board name such as `board:team-a`. */
export function boardNameFromHash(hash: string): string {
  const id = hash.replace(/^#/, "").toLowerCase();
  return BOARD_ID_PATTERN.test(id) ? `board:${id}` : DEFAULT_BOARD_NAME;
}

/** The board id inside a Board name, as the agent token API takes it: `board:team-a` gives `team-a` (ADR-0063). */
export function boardIdOf(boardName: string): string {
  return boardName.replace(/^board:/, "");
}
