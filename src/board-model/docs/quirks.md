---
title: "Board model quirks"
summary: "Behaviours of board-model that callers and tests depend on."
---
# Quirks

## setNoteText writes only the changed middle part

`setNoteText` finds the common prefix and suffix with the new text. It deletes and inserts only the middle. Concurrent edits outside that middle part merge without conflict.

## listNotes cuts merged text to 2,000 characters

Concurrent inserts can push a stored text past 2,000 characters. `listNotes` returns the first 2,000 characters and keeps the note. The stored text keeps its full length.

## stampPresence keeps two fields only

`stampPresence` returns `user` and `cursor` and drops every other field. sync-server relays only that result, so each new presence field needs a schema change here.

## Colours can repeat

`colourForUser` maps every id onto 12 colours. Two people on one board can share a colour. Their name labels still differ.
