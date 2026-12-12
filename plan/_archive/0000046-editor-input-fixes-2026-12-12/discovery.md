---
title: "Discovery - 0000046-editor-input-fixes"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000046-editor-input-fixes

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twenty-seven shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 29` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.27.0`. `canvas-web` is at `0.17.0`.
- Constraining ADRs (unless superseded): ADR-0007 (sign-in fails closed), ADR-0019 (delete keys), ADR-0020 (refusal sentences), ADR-0026 (editor commits), and ADR-0028 (hunt rows).
- Pass 2 probes found these:
  - `sync.ts` calls `onRefused` for every authentication refusal. A refusal for `origin-not-allowed` or `invalid-board-name` signs the person out.
  - The editor's `keydown` closes on Enter during an input method composition. Chromium sends key code 229 for that Enter, and the note keeps a half-built word.
  - After an edit closes by Enter or Escape, focus falls to the page body. The canvas no longer gets Delete or Backspace, so the selected note stays.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
