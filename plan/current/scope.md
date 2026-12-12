---
title: "Scope - Note deletion"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.13.0"
---
# Scope - Note deletion

**Feature:** 0000027-note-deletion
**Version:** 0.13.0

## In Scope

- `deleteNote` in `board-model`.
- `selectAt` and `selectionKey` in `board-input.ts`.
- One local selected note with an overlay outline and a "Delete note" button.
- Delete, Backspace, and Escape on the focused board canvas.

## Out of Scope

- Undo and a trash bin.
- Selecting more than one note.
- A synced selection that others can see.

## Deferred

- Nothing deferred.
