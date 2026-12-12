---
title: "Discovery - 0000027-note-deletion"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000027-note-deletion

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twelve shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 13` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.12.0`
- Prior features (`plan/_archive/`): 0000001 to 0000007, and 0000022 to 0000026.
- Constraining ADRs (unless superseded): ADR-0002 (schema owner), ADR-0014 (pure input functions), and ADR-0016 (a shrink passes the cap).
- Component / data-ownership map (`docs/`): `board-model` owns the note schema and every write to it. `canvas-web` calls it.
- `board-model` exports `createNote`, `moveNote`, `setNoteText`, and `listNotes`. Nothing removes a note.
- `canvas-web` has no selection. A press on a note starts a drag, and a double-click opens the editor.
- `refreshNotes` already destroys the view of a removed note and closes an open editor on it.
- `moveNote` throws on a missing note, and `tryWrite` catches it, so a drag on a deleted note stops quietly.
- Backlog 0000011 asks for `deleteNote` in `board-model` and a Delete key on a selected note.
