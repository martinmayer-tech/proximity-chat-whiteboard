---
title: "Build Log - 0000077-board-history-compaction"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000077-board-history-compaction

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000077-board-history-compaction` |
| Pipeline start | `2026-12-20T03:57:05Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-20T03:57:05Z` |
| End | `pending` |
| Wall clock | `pending` |
| Wall clock (s) | `pending` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

Finding: a Yjs probe reproduces the soak growth. 30,000 map overwrites add 13.8 MiB of server heap and a 601 KB stored state. Each overwrite leaves a tombstone item that Yjs GC cannot remove. Bounding it needs a history reset that rewrites stored board state and forces clients to drop their offline copy.

Blocked: north-star conflict: board history compaction rewrites stored board data (ADR-0076, Hard Limit 4) (2026-12-20T03:58:22Z)

Unblocked: the human approved option 1, a guarded history reset (ADR-0077). Options 2 and 3 filed as backlog 0000079 and 0000080 (2026-12-20T13:21:46Z)

Baseline: lint, typecheck, and unit tests pass. All 50 e2e tests fail to launch Chromium: the container has build 1243 and Playwright wants 1259. CI runs e2e, so the record is None. Output: scratchpad baseline.txt (2026-12-20T13:24:02Z)
