---
title: "Scope - Note text integrity"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.19.0"
---
# Scope - Note text integrity

**Feature:** 0000034-note-text-integrity
**Version:** 0.19.0

## In Scope

- Surrogate-safe diffs in `setNoteText` and cuts in `listNotes`.
- `beginTextEdit` and its commit in `board-model`.
- The note editor commit in `canvas-web`.

## Out of Scope

- Live remote updates inside an open editor.
- Editor text on a board switch (backlog 0000038).

## Deferred

- Nothing deferred.
