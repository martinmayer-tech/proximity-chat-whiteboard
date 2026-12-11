---
title: "Build Log - 0000002-board-persistence"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000002-board-persistence

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000002-board-persistence` |
| Pipeline start | `2026-12-11T00:59:54Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-11T00:59:54Z` |
| End | `2026-12-11T01:02:49Z` |
| Wall clock | `2` |
| Wall clock (s) | `175` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

Baseline: started in the background in a clean clone at the base commit. Output kept in the session scratchpad.
Backlog pickup: 0000011 to 0000015 stay open. None serves board persistence. Review found 0 stale entries.
P0 exchange (problem): Q: what does persistence prove? / A: a board survives a sync-server restart, and a page shows its notes while the server is unreachable. Source: roadmap row 2.
P0 exchange (acceptance criteria): Q: observable outcomes? / A: notes written before a restart read back after it. A reload with no server shows the last notes. Compose keeps boards in a named volume.
P0 exchange (stack): Q: which libraries? / A: the north-star Limits table: PostgreSQL 16 through `pg` with the Hocuspocus database extension, and y-indexeddb in the browser.
P0 exchange (data ownership): Q: who owns the table? / A: `sync-server` owns `board_documents`, as ADR-0002 assigns board documents to it. The change is additive.
P0 exchange (schema change): Q: how does the schema land? / A: a migration proposal first, then numbered SQL files that `sync-server` applies at start under an advisory lock.
P0 exchange (scope): Q: what stays out? / A: a document size cap (S-005 of 0000001), backups, and offline page load without the web server.
P0 exchange (NFR): Q: measurable targets? / A: a clean stop stores every edit. A crash loses at most the last 10 s of edits. A 500-note board reaches a new client within 1 s from PostgreSQL.
P0 exchange (security): Q: credentials? / A: `DATABASE_URL` comes from the environment. Compose uses a local-only password for the dev stack, and PostgreSQL publishes no host port.
P0 exchange (release size): Q: budget? / A: 3 requirements, 8 points, within the large budget of 14.
Scope Lock (happy path): a person adds notes, the server restarts, and the board shows the same notes on reload. [source: agent]
Scope Lock (first-run path): an empty database gets its table on the first start. A new board name starts empty. [source: agent]
Scope Lock (error path): if PostgreSQL is down at start, sync-server logs an error line and exits non-zero, so Compose restarts it. [source: agent]
Scope Lock (cross-session continuity): edits since the last store live in server memory for up to 10 s. The browser keeps its own copy in IndexedDB and merges it on reconnect. [source: agent]
Scope Lock complete. All four scenario paths captured.
P0 exchange (security, revised): Q: does a dev password in `docker-compose.yml` count as a credential? / A: yes, it would trigger the credential stop. Compose runs PostgreSQL with `trust` auth on the internal Compose network and publishes no host port. CI uses the same setting. Recorded in an ADR.
- Design confirmed: agent (2026-12-11T01:02:42Z)
- Complete: P0 (2026-12-11T01:02:49Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-11T01:02:49Z` |
| End | `2026-12-11T01:04:30Z` |
| Wall clock | `1` |
| Wall clock (s) | `101` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `3` |
| Notes | `none` |
- Version: pg 8.23.1 latest at registry.npmjs.org (2026-12-11T01:04:24Z)
- Version: @types/pg 8.23.1 latest at registry.npmjs.org (2026-12-11T01:04:24Z)
- Version: @hocuspocus/extension-database 4.10.0 latest at registry.npmjs.org (2026-12-11T01:04:24Z)
- Version: y-indexeddb 9.0.12 latest at registry.npmjs.org (2026-12-11T01:04:24Z)
- Complete: P1 (2026-12-11T01:04:30Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-11T01:04:30Z` |
| End | `2026-12-11T01:11:01Z` |
| Wall clock | `6` |
| Wall clock (s) | `391` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: REQ-001 (2026-12-11T01:05:19Z)
- GREEN: REQ-001 (2026-12-11T01:06:01Z)
- Tests run: REQ-001: src/sync-server/test/test-req-001-durable-boards.test.ts, src/sync-server/test/test-req-002-sync-server.test.ts, src/sync-server/test/test-req-002-origin.test.ts, src/sync-server/test/test-req-002-error-log.test.ts (2026-12-11T01:06:01Z)
- Done: REQ-001 (code, inline, none, 2026-12-11T01:06:09Z)
- RED: REQ-002 (2026-12-11T01:06:34Z)
- GREEN: REQ-002 (2026-12-11T01:07:33Z)
- Tests run: REQ-002: src/canvas-web/e2e/test-req-002-offline-copy.spec.ts, src/canvas-web/e2e/test-req-004-live-notes.spec.ts (AC-2 passed before the change, because the provider keeps unsent edits in memory. It stays as a regression guard) (2026-12-11T01:07:33Z)
- Done: REQ-002 (code, inline, none, 2026-12-11T01:07:33Z)
- RED: REQ-003 (2026-12-11T01:07:50Z)
- GREEN: REQ-003 (2026-12-11T01:08:34Z)
- Tests run: REQ-003: src/sync-server/test/test-req-003-stack-storage.test.ts, src/sync-server/scripts/board-smoke.ts against a host sync-server restart (2026-12-11T01:08:34Z)
- Done: REQ-003 (config, inline, none, 2026-12-11T01:08:34Z)
- RED: U4 living docs (2026-12-11T01:10:10Z)
- GREEN: U4 living docs (2026-12-11T01:10:11Z)
- Done: U4 living docs (content, inline, none, 2026-12-11T01:10:11Z)
- Tests run: full suite: 57 passed, 0 failed (2026-12-11T01:11:01Z)
- Complete: P2 (2026-12-11T01:11:01Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-11T01:11:01Z` |
| End | `2026-12-11T01:13:28Z` |
| Wall clock | `2` |
| Wall clock (s) | `147` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: 8 docs, 1 cycle, 2 changes (ADR-0006 risk sentence split, docs/quirks.md names the actor), prose-check exit 0 (2026-12-11T01:13:07Z)
- Complete: P3 (2026-12-11T01:13:28Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-11T01:13:28Z` |
| End | `2026-12-11T01:16:30Z` |
| Wall clock | `3` |
| Wall clock (s) | `182` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 0 (2026-12-11T01:13:46Z)
- Complete: P4 (2026-12-11T01:13:46Z)

- P4 closed: 2026-12-11T01:16:30Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `16` |
| Total wall clock (s) | `996` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `1` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `0` |
| Phases skipped | `none` |
- CI duration: 24s (run 48688491937, 2026-12-11T01:16:40Z)
- Merged: PR #2 (2026-12-11T01:16:30Z)
