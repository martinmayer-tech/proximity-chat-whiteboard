---
title: "Feature Brief - 0000027-note-deletion"
summary: "People select a note and delete it, and the deletion syncs to everyone on the board."
---
# Feature Brief - Note deletion

## Business Goal

The next goal in the north star asks for note deletion. Today people can add, edit, and move notes but can't remove one. A board fills with stale notes, and the size cap of 4 MiB makes room only when content goes.

## Features

- US-001: As a person on a board, I want to delete a note, so that the board holds only what matters.
- US-002: As a person on a board, I want to see the note I picked, so that I delete the right one.

## Target Architecture

### Components

- `board-model` gains `deleteNote`.
- `canvas-web` gains a selected note with an outline, the Delete and Backspace keys, and a delete button on the outline.

### Data Ownership

No change. `board-model` owns the note schema. Deletion removes an entry from the existing notes map.

### Integration Points

None new. The deletion syncs as a Yjs update through `sync-server`.

## Stack

Unchanged. Yjs 13, PixiJS 8.23, and React 19.

## Scope Boundaries

### In Scope

- `deleteNote(doc, id)` in `board-model`.
- One selected note per page: a press on a note selects it, and a press on empty board clears it.
- Delete or Backspace on the board deletes the selected note. Escape clears the selection.
- A delete button on the selection outline.

### Out of Scope

- Undo and a trash bin.
- Selecting more than one note.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A deletion reaches a second browser within 500 ms at p95, like other edits.
- The selection outline and button follow the note through pan and zoom.

## Scenario Paths

- Happy path: a person selects a note and presses Delete. The note leaves every page on the board.
- Failure path: two people act on one note at once. One deletes it while the other edits or drags it. Every page ends without the note.

## Acceptance Criteria

1. A person selects a note and presses Delete or Backspace, or clicks the delete button. The note leaves the board on every page.
2. The selected note shows an outline with a delete button, and a press on empty board or Escape clears it.
3. A deletion and a concurrent edit of the same note end with the note gone on every page.
