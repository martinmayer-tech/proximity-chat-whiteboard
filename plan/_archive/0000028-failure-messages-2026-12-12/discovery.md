---
title: "Discovery - 0000028-failure-messages"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000028-failure-messages

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirteen shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 14` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.13.0`
- Prior features (`plan/_archive/`): 0000001 to 0000007, and 0000022 to 0000027.
- Constraining ADRs (unless superseded): ADR-0006 (offline copy), ADR-0007 (sign-in), and ADR-0016 (size cap).
- Component / data-ownership map (`docs/`): `canvas-web` owns the page. `sync-server` owns the refusals.
- `sync-server` refuses in `onAuthenticate` with reason `origin-not-allowed`, `invalid-board-name`, or `unauthorised`. The provider emits `authenticationFailed` with that reason, and the socket stays open.
- The size cap closes the document with reason `board-too-large`. The provider passes it to its `onClose` setting, not to an event.
- The banner shows only while the socket is down, so every refusal leaves the page looking connected (backlog 0000019).
- A probe with WebGL blocked showed PixiJS falling back to its 2D canvas renderer, and the board worked.
- A probe with no canvas context showed an uncaught PixiJS error, no board, and no message (backlog 0000020).
- The e2e sync server allows origin `http://127.0.0.1:5173` only, so a page opened at `localhost` meets a refusal.
