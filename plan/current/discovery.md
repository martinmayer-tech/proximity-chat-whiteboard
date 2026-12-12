---
title: "Discovery - 0000044-mcp-client-hardening"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000044-mcp-client-hardening

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twenty-five shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 27` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.25.0`. `agent-mcp` is at `0.1.1`.
- Constraining ADRs (unless superseded): ADR-0024 (MCP tools over the note routes), ADR-0027 (URL rules), and ADR-0028 (hunt rows).
- Pass 2 probes against `agent-mcp` found these:
  - A 302 from the board URL led `fetch` to follow it. A 200 at the target gave a false success, and the token went with the redirect.
  - When stdin closed during a slow call, the process exited before it sent the reply.
  - A timeout while the body was still arriving gave `internal-error` instead of `unreachable`.
  - A 200 with `{}` as its body gave a tool result with no notes and no error.
- Causes:
  - `call` uses the default `redirect: "follow"`.
  - `main.ts` closes the server and exits on stdin `end`, with calls still running.
  - The body read sits outside the `try` that maps errors.
  - The client casts each body with no shape check.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
