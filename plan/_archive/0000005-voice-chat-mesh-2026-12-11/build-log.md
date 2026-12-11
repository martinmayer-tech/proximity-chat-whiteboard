---
title: "Build Log - 0000005-voice-chat-mesh"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000005-voice-chat-mesh

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000005-voice-chat-mesh` |
| Pipeline start | `2026-12-11T03:29:47Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:29:47Z` |
| End | `2026-12-11T03:31:42Z` |
| Wall clock | `1` |
| Wall clock (s) | `115` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog pickup: 0000018 pulled in, because voice signalling adds message load on the same connections. 0000011 to 0000016 stay open and serve no voice need. Review found 0 stale entries. (2026-12-11T03:30:45Z)
- P0 exchange (problem): Q: what does voice chat prove? / A: people on one board talk to each other over WebRTC, with signalling on the Hocuspocus connection. Source: roadmap row 5. (2026-12-11T03:30:45Z)
- P0 exchange (topology): Q: mesh or server relay? / A: a full mesh of peer connections. The north star names no media server, and row 7 closes distant connections later. (2026-12-11T03:30:45Z)
- P0 exchange (signalling): Q: how do offers travel? / A: as Hocuspocus stateless messages. sync-server routes each to one target connection by awareness client id and stamps the sender id. (2026-12-11T03:30:45Z)
- P0 exchange (rate caps): Q: how to stop floods? / A: sync-server caps each connection at 30 awareness updates and 60 signals per second. This covers backlog 0000018. (2026-12-11T03:30:45Z)
- P0 exchange (glare): Q: who sends the offer? / A: the peer with the lower awareness client id. The other side waits, so two offers never cross. (2026-12-11T03:30:45Z)
- P0 exchange (presence): Q: how do peers know who is in voice? / A: a new presence field voice with a muted flag, or null. board-model owns it, per ADR-0008. (2026-12-11T03:30:45Z)
- P0 exchange (ICE): Q: STUN or TURN servers? / A: none by default. VITE_ICE_SERVERS takes a JSON list at build time. Host candidates work on one machine and a LAN. (2026-12-11T03:30:45Z)
- P0 exchange (scope): Q: what stays out? / A: positional audio, hearing range, a mesh size cap, video, speaking indicators, and TURN servers. (2026-12-11T03:30:45Z)
- P0 exchange (NFR): Q: measurable targets? / A: two local peers connect and receive audio within 3 seconds of joining. sync-server relays a signal within 100 ms at the 95th percentile. (2026-12-11T03:30:45Z)
- P0 exchange (release size): Q: budget? / A: 3 requirements, 11 points, within the large budget of 14. (2026-12-11T03:30:45Z)
- Scope Lock (happy path): two signed-in people join voice on one board and hear each other within 3 seconds. [source: agent] (2026-12-11T03:30:45Z)
- Scope Lock (first-run path): the browser asks for the microphone on the first join. A person alone in voice waits with no peers. [source: agent] (2026-12-11T03:30:45Z)
- Scope Lock (error path): a blocked microphone shows a message and keeps the person out of voice. A bad or unsolicited signal gets dropped by sync-server. [source: agent] (2026-12-11T03:30:46Z)
- Scope Lock (cross-session continuity): a peer that leaves or disconnects closes its peer connections. A reconnect rejoins voice only after a new click. [source: agent] (2026-12-11T03:30:46Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-11T03:30:46Z)
- P0 exchange (acceptance criteria): Q: observable outcomes? / A: two peers in voice receive each other's audio. Mute stops sending and shows as muted. Leave closes the connections. sync-server routes only valid signals between voice peers. (2026-12-11T03:30:46Z)
- P0 exchange (security): Q: who may signal whom? / A: two connections on one board, both in voice. sync-server caps a signal at 16 KB and checks its shape, not the SDP. (2026-12-11T03:30:49Z)
- Baseline: 88 tests pass (29 board-model, 16 canvas-web, 31 sync-server, 9 e2e, 3 sign-in e2e), output /var/tmp/baseline-0000005.log (2026-12-11T03:30:53Z)
- Design confirmed: agent (2026-12-11T03:31:40Z)
- Complete: P0 (2026-12-11T03:31:42Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:31:42Z` |
| End | `2026-12-11T03:33:02Z` |
| Wall clock | `1` |
| Wall clock (s) | `80` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-11T03:33:02Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:33:02Z` |
| End | `2026-12-11T03:48:18Z` |
| Wall clock | `15` |
| Wall clock (s) | `916` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: REQ-001 (2026-12-11T03:33:18Z)
- GREEN: REQ-001 (2026-12-11T03:33:57Z)
- Tests run: REQ-001: src/board-model/test/test-req-001-voice-presence.test.ts and the presence schema test, 33 passed. sync-server 31 passed and canvas-web unit 16 passed after the impacted exact-match updates (2026-12-11T03:33:57Z)
- Done: REQ-001 (code, inline, none, 2026-12-11T03:33:57Z)
- RED: REQ-002 (2026-12-11T03:34:37Z)
- GREEN: REQ-002 (2026-12-11T03:35:10Z)
- Tests run: REQ-002: src/sync-server/test/test-req-002-signal-relay.test.ts and the 8 other sync-server test files, 35 passed (2026-12-11T03:35:10Z)
- Done: REQ-002 (code, inline, none, 2026-12-11T03:35:10Z)
- RED: REQ-003 (2026-12-11T03:35:29Z)
- GREEN: REQ-003 (2026-12-11T03:42:15Z)
- Tests run: REQ-003: src/canvas-web/src/test-req-003-voice-mesh.test.ts, src/canvas-web/e2e/test-req-003-voice-mesh.spec.ts, full canvas-web e2e, sign-in e2e (2026-12-11T03:42:15Z)
- Done: REQ-003 (code, inline, none, 2026-12-11T03:42:15Z)
- RED: U4 living docs (2026-12-11T03:42:39Z)
- GREEN: U4 living docs (2026-12-11T03:46:33Z)
- Done: U4 living docs (content, subagent, none, 2026-12-11T03:46:33Z)
- Tests run: full suite: 103 passed, 0 failed (2026-12-11T03:48:11Z)
- Complete: P2 (2026-12-11T03:48:18Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:48:18Z` |
| End | `2026-12-11T03:57:22Z` |
| Wall clock | `9` |
| Wall clock (s) | `544` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: 234 added lines, so a subagent ran it. 21 edits in 13 files, 1 cycle, prose-check exit 0. It fixed 4 doc claims that differed from the code (2026-12-11T03:55:36Z)
- Tests run: full suite: 103 passed, 0 failed (2026-12-11T03:57:22Z)
- Complete: P3 (2026-12-11T03:57:22Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-11T03:57:22Z` |
| End | `2026-12-11T04:01:12Z` |
| Wall clock | `3` |
| Wall clock (s) | `230` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 0 (2026-12-11T03:57:51Z)
- Complete: P4 (2026-12-11T03:57:51Z)

- P4 closed: 2026-12-11T04:01:12Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `31` |
| Total wall clock (s) | `1885` |
| Total agents spawned | `2` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `2` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `0` |
| Phases skipped | `none` |
- CI duration: 29s (run 48709771178, 2026-12-11T04:01:31Z)
- Merged: PR #5 (2026-12-11T04:01:12Z)
