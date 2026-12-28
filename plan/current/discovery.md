---
title: "Discovery - 0000079-idle-board-unload"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000079-idle-board-unload

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy-eight shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 105` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.80.0`.
- Constraining ADRs: ADR-0078 (history reset), ADR-0083 (state per board), ADR-0092 (unstored boards stay loaded).
- Hocuspocus 4.10 already unloads a board after its last connection closes and its last store ends. The setting `unloadImmediately` defaults to true.
- Two rules of `sync-server` keep an idle board loaded: a reset that still stores, and a last store that failed. A retry runs every 5 seconds.
- A probe ran 10,387 random visits over 4 runs: people, agents, event streams, and dropped sockets. It made 406 stores fail and saw 71 resets. No board stayed loaded.
- The backlog entry asked for a new unload path. The probe shows that none is missing.
- No code reports how many boards sit in memory, so no test or soak would notice a change in Hocuspocus.
- Repo instructions: None.
