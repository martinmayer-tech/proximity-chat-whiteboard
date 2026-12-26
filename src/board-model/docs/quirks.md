---
title: "Board model quirks"
summary: "Behaviours of board-model that callers and tests depend on."
---
# Quirks

## deleteNote wins over a concurrent edit

A Yjs map delete removes the whole note entry. An edit inside that note from another replica merges into the deleted entry, so every replica ends without the note.

## setNoteText writes only the changed middle part

`setNoteText` finds the common prefix and suffix with the new text. It deletes and inserts only the middle. Concurrent edits outside that middle part merge without conflict. The middle widens to whole surrogate pairs, because Yjs stores each half of a split pair as U+FFFD.

## listNotes cuts merged text to 2,000 characters

Concurrent inserts can push a stored text past 2,000 characters. `listNotes` returns the first 2,000 characters and keeps the note. It returns 1,999 when the 2,000th is the first half of a pair. The stored text keeps its full length.

## A text edit commit gives way only inside its own range

`beginTextEdit` keeps a Yjs relative position for each index. A commit replaces the range the person changed. A concurrent edit inside that range gives way, and edits outside it survive. An open edit holds up to 4,002 positions.

## stampPresence keeps three fields only

`stampPresence` returns `user`, `cursor`, and `voice` and drops every other field. sync-server relays only that result. Each new presence field needs a schema change here.

## A missing voice reads as out of voice

`parseVoice` turns both `null` and a missing `voice` into `null`. A state from a client without voice support reads as out of voice.

## A bad voice position drops the whole presence

`parseVoice` returns `undefined` for any `position` that fails `parseCursor`, `null` included. It does not drop the field alone. sync-server then drops that awareness state, and `readPresence` skips it.

## Signal size counts UTF-8 bytes

`parseSignal` and `parseInboundSignal` encode the text before they parse it. They refuse a signal of 16384 characters that holds any multibyte character.

## Colours can repeat

`colourForUser` maps every id onto 12 colours. Two people on one board can share a colour. Their name labels still differ.

## A rebuild drops what no page can show

`rebuildBoard` copies only the known note fields. It drops a note that `listNotes` skips, and any embed or nested type (ADR-0092).
