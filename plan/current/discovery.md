---
title: "Discovery - 0000094-voice-listener-visibility"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000094-voice-listener-visibility

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy-two shipped features` |
| Git pre-flight | `feat/0000094-voice-listener-visibility, at origin/main 60106ce after PR 92` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.72.0`.
- Constraining ADRs: ADR-0008 (presence), ADR-0011 (hearing radius), ADR-0031 (presence ownership), ADR-0052 (printable token names), ADR-0084 (peer bounds), ADR-0088.
- While its cursor is `null`, a page publishes its listener position as `voice.position`. A pointer that leaves the board looks the same as a peer that never shows a cursor.
- `remoteCursors` draws no cursor for such a peer, and the voice bar lists nobody. People cannot see who hears them.
- `cutName` in `board-model` caps a name at its length limit, but keeps control and bidirectional characters.
- ADR-0052 already strips those characters from agent token names with one character class.
- No DOM test setup exists. `react-dom/server` can render a component in the Node test environment.
- Open backlog: this row clears 0000094. Others wait for their rows.
- Repo instructions: None.
