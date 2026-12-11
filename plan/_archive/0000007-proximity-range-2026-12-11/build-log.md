---
title: "Build Log - 0000007-proximity-range"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000007-proximity-range

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000007-proximity-range` |
| Pipeline start | `2026-12-11T04:49:16Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-11T04:49:16Z` |
| End | `2026-12-11T04:51:51Z` |
| Wall clock | `2` |
| Wall clock (s) | `155` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline started in a clean clone. Output goes to the scratchpad file baseline7.txt. (2026-12-11T04:49:29Z)
- Baseline: 110 passed, 0 failed (33 board-model, 23 canvas-web unit, 35 sync-server, 19 e2e). The sign-in suite is outside the baseline command. (2026-12-11T04:50:49Z)
- Backlog pickup: none pulled in. 0000011 to 0000016, 0000019, and 0000020 serve no range need. Review found 0 stale entries. (2026-12-11T04:50:49Z)
- P0 exchange (problem): Q: what does the range prove? / A: groups that work far apart hear nothing of each other, and their peer connections close. Source: north-star goal and roadmap row 7. (2026-12-11T04:50:49Z)
- P0 exchange (radius): Q: how far? / A: a hearing radius of 2000 world units. Each voice fades linearly to silence between 1500 and 2000 units. (2026-12-11T04:50:49Z)
- P0 exchange (connections): Q: when do links open and close? / A: a link opens within 2000 units and closes beyond 2400 units. The gap stops a link flapping at the edge. (2026-12-11T04:50:49Z)
- P0 exchange (symmetry): Q: how do both ends agree? / A: both ends measure between the same published positions. Each position is the cursor, or the voice position a page publishes while its cursor is null. (2026-12-11T04:50:50Z)
- P0 exchange (voice position): Q: what does a page publish? / A: voice.position holds the last own cursor or the view centre, written only while the cursor is null. Cursor moves send no extra update. (2026-12-11T04:50:50Z)
- P0 exchange (unknown position): Q: a peer with no position? / A: it counts as out of range, so no link opens. (2026-12-11T04:50:50Z)
- P0 exchange (answerer): Q: an offer from a peer out of range? / A: the answerer ignores it unless the peer is within 2400 units. (2026-12-11T04:50:50Z)
- P0 exchange (scope): Q: what stays out? / A: a hard peer cap for a crowd in one place, volume controls, and a visible range ring. Backlog 0000021 takes the peer cap. (2026-12-11T04:50:50Z)
- P0 exchange (NFR): Q: measurable targets? / A: a link opens within 3 s of a peer entering range. It closes within 1 s of the peer passing 2400 units. (2026-12-11T04:50:50Z)
- P0 exchange (release size): Q: budget? / A: 3 requirements, 8 points, within the large budget of 14. (2026-12-11T04:50:50Z)
- Scope Lock (happy path): two groups 3000 units apart hear only their own group. A person who walks over joins the other group's links. [source: agent] (2026-12-11T04:50:56Z)
- Scope Lock (first-run path): a person who joins voice before moving the pointer publishes the view centre, so near peers still connect. [source: agent] (2026-12-11T04:50:56Z)
- Scope Lock (error path): an offer from a peer out of range gets no answer. A peer with no position gets no link. [source: agent] (2026-12-11T04:50:56Z)
- Scope Lock (cross-session continuity): a pointer leave keeps the last cursor as the voice position, so links stay open. [source: agent] (2026-12-11T04:50:56Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-11T04:50:56Z)
- P0 exchange (acceptance criteria): Q: observable outcomes? / A: a peer beyond 2000 units has no link and no sound. A peer that walks inside gets a link and is heard. A peer that walks out loses the link. (2026-12-11T04:50:56Z)
- P0 exchange (security): Q: new attack surface? / A: voice.position passes the same 1e9 bound as the cursor. The range also caps the mesh for spread-out boards, which narrows S-501. (2026-12-11T04:50:56Z)
- Design confirmed: agent (2026-12-11T04:51:51Z)
- Complete: P0 (2026-12-11T04:51:51Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-11T04:51:51Z` |
| End | `2026-12-11T04:53:36Z` |
| Wall clock | `1` |
| Wall clock (s) | `105` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-11T04:53:36Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-11T04:53:36Z` |
| End | `2026-12-11T05:03:34Z` |
| Wall clock | `9` |
| Wall clock (s) | `598` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: REQ-001 (2026-12-11T04:53:52Z)
- GREEN: REQ-001 (2026-12-11T04:54:03Z)
- Tests run: REQ-001: src/board-model/test/ (36 tests), src/sync-server/test/ (2026-12-11T04:54:03Z)
- Done: REQ-001 (code, inline, none, 2026-12-11T04:54:03Z)
- RED: REQ-002 (2026-12-11T04:54:24Z)
- GREEN: REQ-002 (2026-12-11T04:54:31Z)
- Tests run: REQ-002: src/canvas-web/src/test-req-002-range-rules.test.ts (2026-12-11T04:54:31Z)
- Done: REQ-002 (code, inline, none, 2026-12-11T04:54:31Z)
- RED: REQ-003 (2026-12-11T04:56:46Z)
- GREEN: REQ-003 (2026-12-11T04:58:29Z)
- Tests run: REQ-003: e2e/test-req-003-range-mesh.spec.ts, e2e/test-req-002-positional-voices.spec.ts, e2e/test-req-003-voice-mesh.spec.ts (11 passed), canvas-web unit (27 passed) (2026-12-11T04:58:29Z)
- Done: REQ-003 (code, inline, none, 2026-12-11T04:58:29Z)
- RED: U4 living docs (2026-12-11T04:58:29Z)
- GREEN: U4 living docs (2026-12-11T05:02:02Z)
- Done: U4 living docs (content, subagent, none, 2026-12-11T05:02:02Z)
- Tests run: full suite: 123 passed, 0 failed (36 board-model, 27 canvas-web unit, 35 sync-server, 22 e2e, 3 sign-in) (2026-12-11T05:03:34Z)
- Complete: P2 (2026-12-11T05:03:34Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-11T05:03:34Z` |
| End | `2026-12-11T05:07:37Z` |
| Wall clock | `4` |
| Wall clock (s) | `243` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: one subagent cycle made 8 edits in 7 files, and prose-check exits 0. (2026-12-11T05:07:25Z)
- Complete: P3 (2026-12-11T05:07:37Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-11T05:07:37Z` |
| End | `2026-12-11T05:12:03Z` |
| Wall clock | `4` |
| Wall clock (s) | `266` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 0 (2026-12-11T05:07:51Z)
- Complete: P4 (2026-12-11T05:07:51Z)

- P4 closed: 2026-12-11T05:12:03Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `22` |
| Total wall clock (s) | `1367` |
| Total agents spawned | `2` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `2` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `0` |
| Phases skipped | `none` |
- CI duration: 27s (run 48718432946, 2026-12-11T05:15:18Z)
- Merged: PR #7 (2026-12-11T05:12:03Z)
