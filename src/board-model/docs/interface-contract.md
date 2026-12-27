---
title: "Board model interface contract"
summary: "The exported functions, types, constants, and error cases of board-model."
---
# Interface contract

The package exports these names from `src/index.ts`. Write functions run in one Yjs transaction.

## Types

- `Note`: `id`, `x`, `y`, `w`, `h`, `text`, `colour`.
- `NewNote`: callers pass `x` and `y`. The other fields are optional.

## createNote(doc: Y.Doc, input: NewNote): string

Adds a note and returns its id. Defaults: `w` 200, `h` 120, `text` `""`, `colour` `#ffe58a`. Without `id`, it generates 21 characters.

Every writer turns each lone surrogate into U+FFFD before it stores text, so all replicas read the same characters (ADR-0033).

Throws `BoardModelError` when:

- `x` or `y` is not finite, or lies past 1e9 from zero (ADR-0084).
- `w` or `h` is not finite or is outside 40 to 2,000.
- `text` is over 2,000 characters.
- `colour` does not match `^#[0-9a-f]{6}$`.
- `id` is not 1 to 64 characters of A-Z, a-z, 0-9, `_`, or `-`.
- `id` already exists.

## moveNote(doc: Y.Doc, id: string, x: number, y: number): void

Sets `x` and `y`. Throws `BoardModelError` when either is not finite or lies past 1e9 from zero, or the note is missing.

## setNoteText(doc: Y.Doc, id: string, text: string): void

Replaces the text. Writes nothing when the text matches and holds no embed. The written range never splits a surrogate pair (ADR-0026). If the text holds an embed, it replaces the whole text, which drops the embed (ADR-0033). Throws `BoardModelError` when `text` is over 2,000 characters and longer than the current text, the note is missing, or the note has no text field.

## beginTextEdit(doc: Y.Doc, id: string): TextEdit

Starts an editor session on a note's text (ADR-0026). `TextEdit.text` holds the text at the start. `TextEdit.commit(next)` writes only the range where `next` differs from that text, mapped onto the current text. Edits that others made outside that range survive. `commit` reads CR and CRLF in the start text as LF, as a textarea does, and keeps them outside the range (ADR-0043). An unchanged text writes nothing. If the text held an embed at the start or holds one now, `commit` replaces the whole text.

`commit` writes once. It returns `false` on a later call, or when the note or its text is gone. It throws `BoardModelError` when `next` is over 2,000 characters and longer than the start text. `beginTextEdit` records the text items in one walk (ADR-0043). `beginTextEdit` throws it when the note is missing.

## deleteNote(doc: Y.Doc, id: string): boolean

Removes the note in one transaction and returns `true`. Returns `false` and writes nothing when no note has the id. Never throws `BoardModelError` (ADR-0019).

## listNotes(doc: Y.Doc): Note[]

Returns valid notes sorted by `id`. Skips entries with a missing or invalid field, or a position past 1e9. A `text` field must be exactly a `Y.Text`, so a `Y.XmlText` makes the note invalid. `text` holds only the string parts, without embeds. Cuts `text` to 2,000 characters, or 1,999 when the cut would split a surrogate pair. Never throws `BoardModelError`.

## History reset (ADR-0078)

- `rebuildBoard(doc)` returns a new document with the same notes and no overwrite history. Its `meta` map holds the retired clocks under `retiredClocks`.
- `retiredClocks(doc)` returns the merged state vector of every replaced history, or an empty map.
- `holdsRetired(update, retired)` is true when an update holds a struct or delete below a retired clock, or does not decode.
- `historyRatio(doc)` returns the stored size, the rebuilt size, and their ratio.
- `reapplyNotes(target, local)` writes each local note that the target lacks or differs on, field by field, and returns the count.

## BoardModelError

An `Error` subclass named `BoardModelError`. The three write functions throw it.

## Presence

Presence holds the short-lived state of one person on a board. It travels as Yjs awareness, and nothing stores it (ADR-0008).

- `Cursor`: `x` and `y` in world units.
- `PresenceUser`: `id`, `name`, `colour`.
- `Voice`: `muted`, a boolean. An optional `position` holds a `Cursor` in world units. A page publishes `position` only while its cursor is `null` (ADR-0011).
- `Presence`: `user`, `cursor`, and `voice`. `cursor` holds a `Cursor` or `null`. `voice` holds a `Voice`, or `null` for a person out of voice.
- `PRESENCE_MAX_BYTES` is 1024. sync-server drops a state whose JSON text takes more than 1024 bytes in UTF-8.
- `POSITION_LIMIT` is 1e9, the largest absolute world coordinate of a cursor or note. `CURSOR_LIMIT` names the same value.
- `MAX_NAME_LENGTH` is 64. `stampPresence` and `readPresence` cut a longer name, and drop a trailing surrogate half (ADR-0084). First they remove control, format, surrogate, and line and paragraph separator characters (ADR-0091).
- `MAX_ID_LENGTH` is 128. A longer user id gives `undefined`.
- `ID_PATTERN`, `COLOUR_PATTERN`, `MIN_SIZE`, `MAX_SIZE`, and `MAX_TEXT_LENGTH` export the note limits for other components.
- `USER_COLOURS` holds 12 colours. White text on each has a contrast ratio of at least 4.5.
- `parseCursor(value)` returns a `Cursor`, `null` for `null`, or `undefined` for a malformed value. It drops extra fields.
- `parseVoice(value)` returns a `Voice`, `null` for `null` or a missing value, or `undefined` for a malformed value. It keeps a `position` that passes `parseCursor`. A malformed `position` makes the whole voice malformed, so `stampPresence` and `readPresence` drop the presence. It drops extra fields.
- `colourForUser(id)` picks a stable colour from `USER_COLOURS` with a 32-bit FNV-1a hash.
- `stampPresence(state, user)` returns the given user with its colour, plus the cursor and voice. A missing cursor or voice becomes `null`. It takes any value, and returns `undefined` for a value that isn't a plain object, or for a malformed cursor or voice.
- `readPresence(state)` returns a relayed `Presence`, or `undefined` when the user, cursor, or voice fails the checks. The colour must come from `USER_COLOURS` (ADR-0051).

The presence functions never throw.

## Signals

A signal carries one WebRTC session description or ICE candidate to one voice peer. Peers exchange signals to set up a call. A signal travels as a Hocuspocus stateless message, and nothing stores it (ADR-0009).

- `SignalDescription`: `type` and `sdp`. `type` is `offer` or `answer`, and `sdp` is a string.
- `SignalCandidate`: `candidate`, a string, plus optional `sdpMid`, `sdpMLineIndex`, and `usernameFragment`.
- `SignalData`: `{ description }` or `{ candidate }`. A `null` candidate marks the end of candidates.
- `OutboundSignal`: `{ t: "signal", to, data }`, sent by a client. `to` is the target awareness client id.
- `InboundSignal`: `{ t: "signal", from, data }`, sent by sync-server. `from` is the sender's awareness client id.
- `SIGNAL_MAX_BYTES` is 16384. It is the largest signal size in bytes of UTF-8 JSON.
- `parseSignalData(value)` returns `SignalData`, or `undefined` for any other shape. It does not parse SDP.
- `parseSignal(text)` reads an `OutboundSignal` from JSON text. It returns `undefined` above 16384 bytes, for a bad client id, or for any other shape.
- `parseInboundSignal(text)` reads an `InboundSignal` in the same way.

A client id is a safe integer of 0 or more. The signal functions never throw.
