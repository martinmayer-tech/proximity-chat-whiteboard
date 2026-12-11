export { BoardModelError, createNote, listNotes, moveNote, setNoteText } from "./notes.ts";
export type { NewNote, Note } from "./notes.ts";
export {
  CURSOR_LIMIT,
  PRESENCE_MAX_BYTES,
  USER_COLOURS,
  colourForUser,
  parseCursor,
  readPresence,
  stampPresence,
} from "./presence.ts";
export type { Cursor, Presence, PresenceUser } from "./presence.ts";
