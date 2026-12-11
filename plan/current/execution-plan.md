# Execution Plan - Voice chat

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000005-voice-chat-mesh
**Version:** 0.5.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-voice-presence.md](requirements/req-001-voice-presence.md) | The voice presence field and the signal schema in `board-model` |
| [req-002-signal-relay.md](requirements/req-002-signal-relay.md) | Signal routing and rate caps in `sync-server` |
| [req-003-voice-mesh.md](requirements/req-003-voice-mesh.md) | Join, mute, leave, and the WebRTC mesh in `canvas-web` |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Audio flows between two local peers after the second join | Within 3 seconds | Playwright test, REQ-003 AC-1 |
| NFR-002 | Performance | Signal relay on localhost, 95th percentile | Under 100 ms | Vitest integration timing |
| NFR-003 | Security | Messages accepted per connection per second | 30 awareness updates, 60 signals | Integration test REQ-002 AC-3 |

## API Summary

No HTTP API change. Stateless messages on the Hocuspocus WebSocket carry signals. No OpenAPI spec applies.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /healthz | Returns `ok` | sync-server |

## Data Model Summary

No table change. Voice presence and signals live in memory only.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Voice presence | sync-server, in memory | voice.muted | part of each presence |
| Signal | sync-server, in transit | t, to or from, data | one sender, one target |
| Peer connection | canvas-web, in memory | remote client id, state | one per voice peer pair |

## Component Interactions

```mermaid
flowchart LR
    A[canvas-web A] -->|stateless signal to B| S[sync-server]
    S -->|signal from A| B[canvas-web B]
    A <-->|WebRTC audio| B
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | `stampPresence` adds `voice: null`. `src/board-model/test/test-req-001-presence-schema.test.ts` AC-3 and the missing-cursor test compare exact objects | U1 |
| Output change | `src/sync-server/test/test-req-002-stamped-presence.test.ts` AC-1 and the auth-disabled test compare exact stamped states | U1 |
| Public interface change | `src/canvas-web/playwright.config.ts` and `playwright.auth.config.ts` need fake media flags for Chromium | U3 |
| New test file | none found. The vitest and Playwright globs pick up new tests | U1, U2, U3 |
| Workflow job or step edit | none found. CI jobs stay as they are | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/board-model/src/presence.ts, src/board-model/src/index.ts | 01f1045 | U1 |
| src/board-model/src/signal.ts | new | U1 |
| src/sync-server/src/server.ts, src/sync-server/src/presence.ts | 01f1045 | U2 |
| src/sync-server/src/signals.ts | new | U2 |
| src/canvas-web/src/App.tsx, src/canvas-web/src/cursors.ts, src/canvas-web/src/styles.css | 01f1045 | U3 |
| src/canvas-web/src/voice.ts | new | U3 |
| src/canvas-web/playwright.config.ts, src/canvas-web/playwright.auth.config.ts, src/canvas-web/src/env.d.ts, src/canvas-web/Dockerfile | 1186bac | U3 |
| docker-compose.yml | 1186bac | U3 |
| src/*/docs/, src/*/component.yml, docs/ | 01f1045 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 voice presence | none | src/board-model/src/, src/board-model/test/, src/sync-server/test/test-req-002-stamped-presence.test.ts | 1 | Both later units import the schema | none |
| U2 signal relay | U1 voice presence | src/sync-server/src/, src/sync-server/test/ | 2 | The browser mesh needs the relay | port:54329 |
| U3 voice mesh | U2 signal relay | src/canvas-web/, docker-compose.yml | 3 | It needs the relay from U2 | port:1234, port:5173, port:1235, port:5174 |
| U4 living docs | U3 voice mesh | src/*/docs/, src/*/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Headless Chromium with a fake microphone completes a local WebRTC call | The voice e2e test checks only signalling |
| A-002 | Host ICE candidates connect two browsers on one machine and on a GitHub runner | CI needs a local STUN server |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
