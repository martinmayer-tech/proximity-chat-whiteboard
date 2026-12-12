---
title: "ADR 0019: Note deletion with one local selection"
summary: "board-model deletes a note with a map delete that returns whether it removed one. canvas-web deletes the one selected note by key or button."
status: "accepted"
component: "board-model"
version: "0.13.0"
---
# ADR-0019 - Note deletion with one local selection

**Feature:** 0000027-note-deletion
**Decided by:** agent
**Date:** 2026-12-12T02:01:17Z

## Context

People can't remove a note (backlog 0000011). `board-model` owns every write to the note schema (ADR-0002). `canvas-web` has no selection: a press on a note starts a drag, and a double-click opens the editor. Two people can act on one note at once.

## Decision

- `deleteNote(doc, id)` deletes the note's entry from the notes map in one transaction. It returns `true` when it removed a note and `false` when no note had that id.
- A missing note is no error, because another person may have deleted it first.
- `canvas-web` keeps one selected note id per page. A press on a note selects it, and a press on empty board clears it. The selection never syncs.
- Delete or Backspace on the focused board deletes the selected note. Escape clears the selection.
- An overlay outline frames the selected note and holds a "Delete note" button for pointer-only use.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `deleteNote` throws on a missing id, like `moveNote` | Matches the other writers | A delete that races another delete raises an error the person can't act on | The result is the same either way |
| A tombstone flag on the note | Allows undo later | Deleted notes keep their bytes against the size cap | The cap needs a real removal |
| Delete only from a button in the editor | No selection state | Two steps, and no keyboard path | Select and Delete is the common whiteboard pattern |
| Synced selection | Others see who holds a note | More awareness traffic and a new presence field | Not needed for deletion |

## Consequences

**Positive:**
- People can remove notes. A delete frees space under the size cap.

**Negative:**
- No undo exists, so a deleted note is gone.

**Risks:**
- A stray Backspace deletes a note. Only a focused board with a visible selection reacts.
