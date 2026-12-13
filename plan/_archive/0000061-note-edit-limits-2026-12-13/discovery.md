---
title: "Discovery - 0000061-note-edit-limits"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000061-note-edit-limits

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirty-three shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 35` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.33.0`. `board-model` is at `0.10.0`.
- Constraining ADRs (unless superseded): ADR-0026 (merged text edits), ADR-0033 (embed repair), ADR-0036 (editor input rules), and ADR-0037 (third hunt rows).
- Pass 3 probes found these:
  - Concurrent edits can merge a note past 2,000 characters. After that, every edit to it throws, so the page drops it without a word.
  - `beginTextEdit` walks the text once per character, so a note with 32,000 items takes 6.6 s to open.
  - A second `commit` on one `TextEdit` writes its change again, so the text doubles.
  - `setNoteText` with the same visible text leaves an embed in place, against ADR-0033.
  - A textarea turns CR and CRLF into LF, so opening and closing a note rewrites its line ends.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
