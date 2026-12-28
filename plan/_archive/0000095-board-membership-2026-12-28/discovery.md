---
title: "Discovery - 0000095-board-membership"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000095-board-membership

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy-three shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main 646f59b after PR 100` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.75.0`.
- Constraining ADRs: ADR-0007 (auth fails closed), ADR-0022 (agent tokens), ADR-0041 (outage or refusal), ADR-0049 (offline copy), ADR-0088, ADR-0092.
- `onAuthenticate` checks the token and the board name. It never asks who may open the board.
- `POST /api/v1/agent-tokens` accepts any board name from any signed-in person.
- `board_documents` has no owner column, so no existing board names its owner. `agent_tokens.owner_id` proves an issue, not ownership.
- The sign-in token carries `sub` and a name. It carries no email address, so the server can't look up a person to invite.
- A page with no board in its address opens `board:lobby`, so every new person lands on one shared name.
- The sign-in flow keeps the address fragment in session storage. A fragment never reaches the server.
- Three sign-in browser tests put two accounts on one board with no invitation.
- With auth off, every client is `anonymous`, and the browser suites and the soak depend on that.
- The last three `Mutation nightly` runs on `main` stopped at the 90-minute job limit. The runs before took 51 and 55 minutes.
- Open backlog: this row clears 0000095. Others wait for their rows.
- Repo instructions: None.
