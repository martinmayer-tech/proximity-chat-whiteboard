---
title: "Discovery - 0000043-note-text-schema"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000043-note-text-schema

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twenty-four shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 26` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.24.0`. `board-model` is at `0.9.1`.
- Constraining ADRs (unless superseded): ADR-0002 (board schema), ADR-0026 (merged text edits), and ADR-0028 (hunt rows).
- Pass 2 probes in `board-model` found these:
  - Another client inserted an embed at the start of "hello world". `listNotes` read "hello world". `setNoteText` to "hello there" then gave "hellothered". An editor commit gave the same.
  - A note whose text was a `Y.XmlText` with bold markup read as `<b>abc</b>`. The `instanceof Y.Text` check passes for `Y.XmlText`.
  - A note made with "x\ud800y" read the lone surrogate on its own replica, and "x�y" on the other.
- Causes:
  - An embed counts as one Yjs index but adds nothing to `toString()`. String offsets then miss by one per embed.
  - `Y.XmlText` extends `Y.Text`, and its `toString()` writes markup.
  - Yjs encodes text as UTF-8, which turns a lone surrogate into U+FFFD on the wire only.
- Callers catch `BoardModelError`: the agent routes answer 400, and the canvas editor ignores the write.
- The roadmap row says writers refuse such text. A writer can't refuse what another client wrote, so the design settles the rule.
- Open backlog: 0000033, 0000037 to 0000040, and 0000047 to 0000054. Backlog 0000049 (note text overflow) stays apart.
