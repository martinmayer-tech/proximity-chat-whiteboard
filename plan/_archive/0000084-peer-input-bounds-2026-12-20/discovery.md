---
title: "Discovery - 0000084-peer-input-bounds"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000084-peer-input-bounds

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixty-six shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main d4d05bf after PR 75` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.66.0`.
- Constraining ADRs: ADR-0008 (presence), ADR-0024 (agent-mcp), ADR-0034 (response shapes), ADR-0043 (text limit), ADR-0051 (stamped presence), ADR-0080.
- The audit confirmed these in code:
  - `readPresence` and `stampPresence` in `presence.ts` accept a name and id of any length. Only the 1024-byte presence cap bounds them.
  - `assertPosition` and `readNote` in `notes.ts` accept any finite x and y. Cursors already stop at 1e9.
  - The `notes.ts` check `from.type !== ytext || to.type !== ytext` never fails. The guard at the commit start already proves the text matches.
  - `readBody` in `board-client.ts` reads the whole response with no size limit.
  - The `agent-mcp` note schema checks types only. It passes any id, size, colour, or text length to the agent.
- `agent-mcp` already depends on `board-model`, so it can reuse the note limits.
- Open backlog: 0000079, 0000080, 0000081, 0000088, 0000089. None serves this row. Left.
- Repo instructions: None.
