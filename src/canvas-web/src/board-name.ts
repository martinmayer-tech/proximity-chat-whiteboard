export const DEFAULT_BOARD_NAME = "board:lobby";

const BOARD_ID_PATTERN = /^[a-z0-9-]{1,64}$/;

/** Maps a location hash such as `#team-a` to a Board name such as `board:team-a`. */
export function boardNameFromHash(hash: string): string {
  const id = hash.replace(/^#/, "").toLowerCase();
  return BOARD_ID_PATTERN.test(id) ? `board:${id}` : DEFAULT_BOARD_NAME;
}
