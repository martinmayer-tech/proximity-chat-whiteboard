---
title: "Discovery - 0000064-voice-rebuild-gain"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000064-voice-rebuild-gain

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirty-six shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 38` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.36.0`. `canvas-web` is at `0.21.0`.
- Constraining ADRs (unless superseded): ADR-0010 (positional voice), ADR-0011 (hearing range), ADR-0032 (link rebuild and pacing), and ADR-0037 (third hunt rows).
- Pass 3 probes found these:
  - When the answerer rebuilds a link from a fresh offer, no voice placement runs. The new link has no distance, so its gain stays 0 until an awareness change.
  - The signal pacer keeps queued signals for a link that closed. A stale offer can then reach the peer after the rebuild.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
