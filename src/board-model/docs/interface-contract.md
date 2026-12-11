---
title: "Board model interface contract"
summary: "The exported functions, types, and error cases of board-model."
---
# Interface contract

The package exports these names from `src/index.ts`. Write functions run in one Yjs transaction.

## Types

- `Note`: `id`, `x`, `y`, `w`, `h`, `text`, `colour`.
- `NewNote`: callers pass `x` and `y`. The other fields are optional.

## createNote(doc: Y.Doc, input: NewNote): string

Adds a note and returns its id. Defaults: `w` 200, `h` 120, `text` `""`, `colour` `#ffe58a`. Without `id`, it generates 21 characters.

Throws `BoardModelError` when:

- `x` or `y` is not finite.
- `w` or `h` is not finite or is outside 40 to 2,000.
- `text` is over 2,000 characters.
- `colour` does not match `^#[0-9a-f]{6}$`.
- `id` is not 1 to 64 characters of A-Z, a-z, 0-9, `_`, or `-`.
- `id` already exists.

## moveNote(doc: Y.Doc, id: string, x: number, y: number): void

Sets `x` and `y`. Throws `BoardModelError` when either is not finite, or the note is missing.

## setNoteText(doc: Y.Doc, id: string, text: string): void

Replaces the text. Writes nothing when the text matches. Throws `BoardModelError` when `text` is over 2,000 characters, the note is missing, or the note has no text field.

## listNotes(doc: Y.Doc): Note[]

Returns valid notes sorted by `id`. Skips entries with a missing or invalid field. Cuts `text` to 2,000 characters. Never throws `BoardModelError`.

## BoardModelError

An `Error` subclass named `BoardModelError`. The three write functions throw it.
