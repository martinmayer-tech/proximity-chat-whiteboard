---
title: "Build Log - 0000070-short-lived-turn-credentials"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000070-short-lived-turn-credentials

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000070-short-lived-turn-credentials` |
| Pipeline start | `2026-12-18T02:17:51Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-18T02:17:51Z` |
| End | `pending` |
| Wall clock | `pending` |
| Wall clock (s) | `pending` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog pickup: 0000070 pulled in, it is this roadmap row. Track: light (no new component, no schema change). (2026-12-18T02:18:52Z)
- Self-check (light) behaviour: with TURN_SECRET set, sync-server answers GET /api/v1/turn-credentials with coturn use-auth-secret credentials that expire after TURN_TTL_SECONDS. The page fetches them on each voice join and falls back to VITE_ICE_SERVERS. Source: north star Relay security limit, backlog 0000070. (2026-12-18T02:18:57Z)
- Self-check (light) acceptance: Vitest covers the credential, the route refusals, and the page fetch with fallback. The relay suite connects with minted credentials only. (2026-12-18T02:19:00Z)
- Self-check (light) version: minor bump. Product 0.56.0, sync-server 0.29.0, canvas-web 0.37.0. (2026-12-18T02:19:00Z)
- Design confirmed: agent (2026-12-18T02:19:21Z)
