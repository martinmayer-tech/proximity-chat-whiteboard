---
title: "Build Log - 0000006-positional-audio"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000006-positional-audio

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000006-positional-audio` |
| Pipeline start | `2026-12-11T04:01:43Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-11T04:01:43Z` |
| End | `2026-12-11T04:09:58Z` |
| Wall clock | `8` |
| Wall clock (s) | `495` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog pickup: none pulled in. 0000011 to 0000016 and 0000019 stay open and serve no audio need. Review found 0 stale entries. (2026-12-11T04:03:10Z)
- P0 exchange (problem): Q: what does positional audio prove? / A: each voice comes from the direction of its speaker's cursor relative to the listener's cursor, at a volume that falls with distance. Source: north-star goal and roadmap row 6. (2026-12-11T04:03:10Z)
- P0 exchange (engine): Q: how to place voices? / A: Web Audio in the browser. Each remote stream feeds its own PannerNode with the HRTF model into one AudioContext per page. No new library. (2026-12-11T04:03:11Z)
- P0 exchange (listener): Q: where does the listener stand? / A: at the person's own cursor in world units. After a pointer leave it keeps the last position. Before any cursor it stands at the view centre. (2026-12-11T04:03:11Z)
- P0 exchange (mapping): Q: how do board axes map to audio axes? / A: world x maps to audio x. World y maps to audio z, so a cursor higher on the board sounds ahead. Camera zoom and pan change nothing. (2026-12-11T04:03:11Z)
- P0 exchange (distance): Q: what volume curve? / A: the Web Audio inverse model with a reference distance of 300 world units and rolloff 1. A voice 1200 units away plays at a quarter of full gain. Row 7 adds the hearing radius. (2026-12-11T04:03:11Z)
- P0 exchange (smoothing): Q: how to avoid clicks as cursors move? / A: each position change ramps with setTargetAtTime over a 50 ms time constant. (2026-12-11T04:03:11Z)
- P0 exchange (Chromium quirk): Q: how does a WebRTC stream reach Web Audio? / A: a muted audio element keeps the stream flowing, and a MediaStreamAudioSourceNode feeds the panner. (2026-12-11T04:03:11Z)
- P0 exchange (scope): Q: what stays out? / A: the hearing radius and connection close (row 7), volume controls, speaking indicators, and room reverb. (2026-12-11T04:03:11Z)
- P0 exchange (NFR): Q: measurable targets? / A: a remote cursor move reaches its panner within 200 ms on localhost. A voice placed to one side plays at least 6 dB louder in that ear. A voice at 1200 units plays at least 9 dB quieter than one at 300. (2026-12-11T04:03:11Z)
- P0 exchange (release size): Q: budget? / A: 3 requirements, 9 points, within the large budget of 14. (2026-12-11T04:03:11Z)
- Scope Lock (happy path): two people in voice hear each other from the side and at the distance of their cursors. [source: agent] (2026-12-11T04:03:11Z)
- Scope Lock (first-run path): a person who joins before moving the pointer hears from the view centre. A peer with no cursor yet plays at the listener position at full gain. [source: agent] (2026-12-11T04:03:11Z)
- Scope Lock (error path): a browser without Web Audio, or a suspended AudioContext, falls back to the plain audio element. [source: agent] (2026-12-11T04:03:11Z)
- Scope Lock (cross-session continuity): a peer that leaves voice disconnects its panner. A rejoin builds a new graph. [source: agent] (2026-12-11T04:03:11Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-11T04:03:11Z)
- P0 exchange (acceptance criteria): Q: observable outcomes? / A: a voice to the right plays louder in the right ear. A distant voice plays quieter. Each voice has its own panner at its own cursor. The listener follows the own cursor and ignores zoom. (2026-12-11T04:03:11Z)
- P0 exchange (security): Q: new attack surface? / A: none on the server. Cursor positions already pass the 1e9 bound in board-model, so a panner never gets a non-finite value. (2026-12-11T04:03:11Z)
- Baseline: 99 passed, 1 failed (src/canvas-web/e2e/test-req-004-live-notes.spec.ts), 3 sign-in tests not run after the failure, output /var/tmp/baseline-0000006.log. Three local e2e runs failed the same way. Each Chromium instance gives at most 16 WebGL contexts, and the e2e tests never close their browser contexts. From page 17 on, a worker gets no board canvas (2026-12-11T04:08:48Z)
- Backlog pickup addendum: the e2e context leak joins this run, because 0000006 adds more e2e pages and every later full suite fails without it (2026-12-11T04:08:53Z)
- Design confirmed: agent (2026-12-11T04:09:57Z)
- Complete: P0 (2026-12-11T04:09:58Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-11T04:09:58Z` |
| End | `2026-12-11T04:11:31Z` |
| Wall clock | `1` |
| Wall clock (s) | `93` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-11T04:11:31Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-11T04:11:31Z` |
| End | `2026-12-11T04:38:52Z` |
| Wall clock | `27` |
| Wall clock (s) | `1641` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: REQ-001 (2026-12-11T04:11:47Z)
- GREEN: REQ-001 (2026-12-11T04:12:00Z)
- Tests run: REQ-001: src/canvas-web/src/test-req-001-spatial-mapping.test.ts (2026-12-11T04:12:00Z)
- Done: REQ-001 (code, inline, none, 2026-12-11T04:12:00Z)
- RED: REQ-003 (2026-12-11T04:12:17Z)
- GREEN: REQ-003 (2026-12-11T04:14:27Z)
- Tests run: REQ-003: full canvas-web e2e three times, 15 passed each in about 25 s. Sign-in e2e, 3 passed (2026-12-11T04:14:27Z)
- Done: REQ-003 (code, inline, none, 2026-12-11T04:14:27Z)
- RED: REQ-002 (2026-12-11T04:15:32Z)
- Requirement change: cosmetic: REQ-002 AC-1 and NFR-002 now measure the level difference between ears from 2 to 8 kHz. Chromium HRTF shifts a voice's lower tones between ears by about 3 dB only, and by about 13 dB in that band (2026-12-11T04:34:45Z)
- Deviation: REQ-002 (U2): the positional spec feeds a voice-like WAV file to the fake microphone. Its pages turn off echo cancellation, gain control, and noise suppression. All pages in one browser share the file, so echo cancellation removed each peer's voice. The other two drifted the level (2026-12-11T04:34:54Z)
- Deviation: REQ-002 (U2): the 0000005 mute test now compares output levels from __voice.levels(). With each audio element muted, the inbound totalAudioEnergy reads 0 (2026-12-11T04:34:55Z)
- GREEN: REQ-002 (2026-12-11T04:34:55Z)
- Tests run: REQ-002: src/canvas-web/e2e/test-req-002-positional-voices.spec.ts three times, full canvas-web e2e twice (19 passed each), canvas-web unit (23 passed), sign-in e2e (3 passed) (2026-12-11T04:34:55Z)
- Done: REQ-002 (code, inline, none, 2026-12-11T04:34:55Z)
- RED: U4 living docs (2026-12-11T04:35:00Z)
- Deviation: REQ-003 (U3): an auto fixture in e2e/boards.ts closes each test's contexts, where the design named afterEach. The design now names the fixture (2026-12-11T04:37:30Z)
- GREEN: U4 living docs (2026-12-11T04:37:30Z)
- Done: U4 living docs (content, subagent, none, 2026-12-11T04:37:30Z)
- Tests run: full suite: 113 passed, 0 failed. The baseline failure in test-req-004-live-notes.spec.ts no longer occurs (2026-12-11T04:38:52Z)
- Complete: P2 (2026-12-11T04:38:52Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-11T04:38:52Z` |
| End | `2026-12-11T04:43:11Z` |
| Wall clock | `4` |
| Wall clock (s) | `259` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: one subagent cycle made 8 edits in 4 files, and prose-check exits 0. (2026-12-11T04:42:58Z)
- Complete: P3 (2026-12-11T04:43:11Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-11T04:43:11Z` |
| End | `2026-12-11T04:46:59Z` |
| Wall clock | `3` |
| Wall clock (s) | `228` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 0 (2026-12-11T04:43:28Z)
- Complete: P4 (2026-12-11T04:43:28Z)

- P4 closed: 2026-12-11T04:46:59Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `45` |
| Total wall clock (s) | `2716` |
| Total agents spawned | `2` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `2` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `0` |
| Phases skipped | `none` |
- CI duration: 22s (run 48715455766, 2026-12-11T04:48:59Z)
- Merged: PR #6 (2026-12-11T04:46:59Z)
