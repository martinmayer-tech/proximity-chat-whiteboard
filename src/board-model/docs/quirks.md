---
title: "Board model quirks"
summary: "Two behaviours of board-model that callers and tests depend on."
---
# Quirks

## setNoteText writes only the changed middle part

`setNoteText` finds the common prefix and suffix with the new text. It deletes and inserts only the middle. Concurrent edits outside that middle part merge without conflict.

## listNotes cuts merged text to 2,000 characters

Concurrent inserts can push a stored text past 2,000 characters. `listNotes` returns the first 2,000 characters and keeps the note. The stored text keeps its full length.
