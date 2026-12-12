---
title: "Discovery - 0000034-note-text-integrity"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000034-note-text-integrity

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with eighteen shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 20` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.18.0`. `board-model` is at `0.8.0`, and `canvas-web` at `0.15.0`.
- Constraining ADRs (unless superseded): ADR-0019 (note deletion and selection) and ADR-0025 (bug hunt rows).
- A probe in the scratchpad changed note text from `a😀b` to `a😁b` with `setNoteText`. Every replica read `�` in place of the emoji.
- The cause: `setNoteText` diffs UTF-16 code units. The two emoji share a high surrogate, so the edit splits the pair, and Yjs encodes each lone half as U+FFFD.
- `listNotes` cuts text at 2000 code units, which can also split a pair.
- A second probe showed the note editor in `board-view.ts` writes its whole value on close. A person who opens and closes the editor without typing erases another person's edit made meanwhile.
- Open backlog: 0000033 and 0000037 to 0000040, outside this row.
