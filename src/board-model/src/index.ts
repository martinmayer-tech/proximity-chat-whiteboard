export {
  BoardModelError,
  COLOUR_PATTERN,
  ID_PATTERN,
  MAX_SIZE,
  MAX_TEXT_LENGTH,
  MIN_SIZE,
  beginTextEdit, createNote, deleteNote, listNotes, moveNote, setNoteText } from "./notes.ts";
export type { TextEdit } from "./notes.ts";
export type { NewNote, Note } from "./notes.ts";
export {
  CURSOR_LIMIT,
  MAX_ID_LENGTH,
  MAX_NAME_LENGTH,
  POSITION_LIMIT,
  PRESENCE_MAX_BYTES,
  USER_COLOURS,
  colourForUser,
  parseCursor,
  readPresence,
  stampPresence,
  visibleName,
} from "./presence.ts";
export type { Cursor, Presence, PresenceUser } from "./presence.ts";
export { META_ROOT, RETIRED_KEY, holdsRetired, historyRatio, rebuildBoard, reapplyNotes, retiredClocks } from "./history.ts";
