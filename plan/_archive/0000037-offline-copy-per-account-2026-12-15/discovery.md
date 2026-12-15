---
title: "Discovery - 0000037-offline-copy-per-account"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000037-offline-copy-per-account

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirty-eight shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 41` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.38.0`. `canvas-web` is at `0.23.0`.
- Constraining ADRs (unless superseded): ADR-0006 (offline copy), ADR-0007 (sign-in), and ADR-0047 (backlog clearance rows).
- Pass 3 probes found these:
  - `canvas-web` names each IndexedDB copy by board name only, so the next account on a browser reads the last account's notes.
  - The copy survives sign-out, so unsynced edits could reach the server under the next session.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
