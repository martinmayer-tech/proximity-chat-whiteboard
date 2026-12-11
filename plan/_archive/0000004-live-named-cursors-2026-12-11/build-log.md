---
title: "Build Log - 0000004-live-named-cursors"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000004-live-named-cursors

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000004-live-named-cursors` |
| Pipeline start | `2026-12-11T03:02:51Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:02:51Z` |
| End | `2026-12-11T03:05:29Z` |
| Wall clock | `2` |
| Wall clock (s) | `158` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: started 2026-12-11T03:03:01Z, output /var/tmp/baseline-0000004.log (2026-12-11T03:03:01Z)
- Baseline: 67 tests pass (21 board-model, 13 canvas-web, 25 sync-server, 6 e2e, 2 sign-in e2e). A stale Vite server on port 5174 failed the first sign-in run. The agent stopped it and reran. (2026-12-11T03:04:09Z)
- Backlog pickup: 0000017 pulled in, because this run changes sync-server and its docs. 0000011 to 0000016 stay open and serve no cursor need. Review found 0 stale entries. (2026-12-11T03:04:33Z)
- P0 exchange (problem): Q: what do live cursors prove? / A: each person sees the others' cursors with a name and colour, so people in one area can identify each other. Source: roadmap row 4 and the north-star goal. (2026-12-11T03:04:33Z)
- P0 exchange (protocol): Q: which channel carries cursors? / A: Yjs awareness on the Hocuspocus connection, as the north-star notes say. Nothing stores awareness, so no table changes. (2026-12-11T03:04:33Z)
- P0 exchange (security): Q: can a client claim another name? / A: no. sync-server stamps the user id, name, and colour from the connection context in beforeHandleAwareness. It keeps one awareness client per connection and drops other fields. (2026-12-11T03:04:33Z)
- P0 exchange (data ownership): Q: who owns presence? / A: board-model defines the presence schema and the colour rule. sync-server owns the relayed state in memory. canvas-web owns only its local cursor. (2026-12-11T03:04:33Z)
- P0 exchange (dev mode): Q: names with AUTH_DISABLED=true? / A: every connection becomes Anonymous with an id from its awareness client, so colours still differ. (2026-12-11T03:04:33Z)
- P0 exchange (scope): Q: what stays out? / A: voice, proximity ranges, avatars, selection highlights, and follow mode. (2026-12-11T03:04:33Z)
- P0 exchange (NFR): Q: measurable targets? / A: sync-server relays a cursor update to a peer within 100 ms on localhost. canvas-web sends at most 20 updates per second. A presence state above 1024 bytes gets dropped. (2026-12-11T03:04:33Z)
- P0 exchange (release size): Q: budget? / A: 3 requirements, 8 points, within the large budget of 14. (2026-12-11T03:04:33Z)
- Scope Lock (happy path): two signed-in people open one board and each sees the other's cursor move, labelled with the right name and colour. [source: agent] (2026-12-11T03:04:33Z)
- Scope Lock (first-run path): a person alone on a board sees no remote cursors. A second person who joins appears at once. [source: agent] (2026-12-11T03:04:33Z)
- Scope Lock (error path): a client that sends a false name or a malformed cursor gets its name replaced and the bad cursor dropped. [source: agent] (2026-12-11T03:04:33Z)
- Scope Lock (cross-session continuity): a peer that leaves loses its cursor on the other screens. A reconnect shows the cursor again on the next move. [source: agent] (2026-12-11T03:04:33Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-11T03:04:33Z)
- P0 exchange (acceptance criteria): Q: observable outcomes? / A: a peer sees a named, coloured cursor that follows the pointer in world space. sync-server overrides spoofed names and drops bad cursors. A cursor disappears when its peer leaves or its pointer leaves the canvas. (2026-12-11T03:04:33Z)
- Design confirmed: agent (2026-12-11T03:05:24Z)
- Complete: P0 (2026-12-11T03:05:29Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:05:29Z` |
| End | `2026-12-11T03:06:54Z` |
| Wall clock | `1` |
| Wall clock (s) | `85` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-11T03:06:54Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:06:54Z` |
| End | `2026-12-11T03:20:11Z` |
| Wall clock | `13` |
| Wall clock (s) | `797` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: REQ-001 (2026-12-11T03:07:07Z)
- GREEN: REQ-001 (2026-12-11T03:07:29Z)
- Tests run: REQ-001: src/board-model/test/test-req-001-presence-schema.test.ts and the board schema test, 28 passed (2026-12-11T03:07:29Z)
- Done: REQ-001 (code, inline, none, 2026-12-11T03:07:29Z)
- RED: REQ-002 (2026-12-11T03:08:14Z)
- GREEN: REQ-002 (2026-12-11T03:08:36Z)
- Tests run: REQ-002: src/sync-server/test/test-req-002-stamped-presence.test.ts and the 7 other sync-server test files, 30 passed (2026-12-11T03:08:39Z)
- Done: REQ-002 (code, inline, none, 2026-12-11T03:08:39Z)
- RED: REQ-003 (2026-12-11T03:09:01Z)
- Rework: REQ-001 (U1 presence schema): four user colours gave white labels a contrast below 4.5. The agent darkened them and added a contrast test (2026-12-11T03:09:52Z)
- GREEN: REQ-003 (2026-12-11T03:11:23Z)
- Tests run: REQ-003: src/canvas-web/src/test-req-003-live-cursors.test.ts, e2e/test-req-003-live-cursors.spec.ts, and e2e-auth/test-req-003-signed-in-cursors.spec.ts. canvas-web unit 16 passed, e2e 9 passed, sign-in e2e 3 passed (2026-12-11T03:11:23Z)
- Done: REQ-003 (code, inline, none, 2026-12-11T03:11:23Z)
- RED: U4 living docs (2026-12-11T03:13:48Z)
- GREEN: U4 living docs (2026-12-11T03:15:02Z)
- Done: U4 living docs (content, subagent, none, 2026-12-11T03:15:02Z)
- Rework: REQ-003 (U3 live cursors): the full suite failed one sign-in test. The cursor test and the sign-in test signed in as one user from two workers, and Keycloak refused one sign-in. The cursor test now uses two users of its own (2026-12-11T03:19:05Z)
- Tests run: full suite: 87 passed, 0 failed (2026-12-11T03:20:11Z)
- Complete: P2 (2026-12-11T03:20:11Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:20:11Z` |
| End | `2026-12-11T03:25:25Z` |
| Wall clock | `5` |
| Wall clock (s) | `314` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Rework: REQ-002 (U2 stamped presence): the docs pass found that the size check counted UTF-16 characters, not bytes. The server now counts UTF-8 bytes, and a new test sends 700 two-byte characters (2026-12-11T03:24:02Z)
- Docs edit pass: 189 added lines, so a subagent ran it. 14 edits in 9 files, 1 cycle, prose-check exit 0. It also found the byte-count defect above (2026-12-11T03:24:02Z)
- Tests run: full suite: 88 passed, 0 failed (2026-12-11T03:25:22Z)
- Complete: P3 (2026-12-11T03:25:25Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:25:25Z` |
| End | `2026-12-11T03:29:28Z` |
| Wall clock | `4` |
| Wall clock (s) | `243` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 3 (2026-12-11T03:25:43Z)
- Complete: P4 (2026-12-11T03:25:45Z)

- P4 closed: 2026-12-11T03:29:28Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `26` |
| Total wall clock (s) | `1597` |
| Total agents spawned | `2` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `2` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- CI duration: 21s (run 48705798725, 2026-12-11T03:29:38Z)
- Merged: PR #4 (2026-12-11T03:29:28Z)
