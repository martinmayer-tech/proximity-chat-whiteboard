# Execution Plan - Proximity range

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000007-proximity-range
**Version:** 0.7.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-voice-position.md](requirements/req-001-voice-position.md) | An optional, bounded position in the voice presence |
| [req-002-range-rules.md](requirements/req-002-range-rules.md) | The pure range gain and link decision |
| [req-003-range-mesh.md](requirements/req-003-range-mesh.md) | The voice mesh links and fades voices by range |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | A peer moves inside 2000 units until its link carries audio | Within 3 s on localhost | Playwright test, REQ-003 AC-2 |
| NFR-002 | Performance | A peer moves beyond 2400 units until its link closes | Within 1 s | Playwright test, REQ-003 AC-3 |
| NFR-003 | Usability | Level of a peer between 2000 and 2400 units, against its level at 300 units | At least 40 dB lower | Playwright level probe, REQ-003 AC-3 |
| NFR-004 | Performance | Each range function | Under 1 microsecond on average over 10000 calls | Vitest, REQ-002 |

## API Summary

No HTTP API change. No OpenAPI spec applies. The awareness voice state gains one optional field.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /healthz | Returns `ok` | sync-server |

## Data Model Summary

No stored data change. Awareness state lives in memory on `sync-server` and in each browser.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Voice presence | sync-server, schema in board-model | muted, optional position | one per client in voice |
| Range gain | canvas-web, in memory | peer client id, gain | one per link |

## Component Interactions

```mermaid
flowchart LR
    A[Awareness: cursor or voice.position] --> R[range.ts: distance, keepLink, rangeGain]
    R -->|open or close| L[Peer links]
    R -->|gain| G[Range GainNode]
    P[HRTF PannerNode] --> G
    G --> M[Master gain]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Schema or data shape change | `src/board-model/test/test-req-001-voice-presence.test.ts` and `test-req-001-presence-schema.test.ts` check the voice shape. A voice without a position keeps its shape, so both still pass | U1 |
| Schema or data shape change | `src/sync-server/test/test-req-002-signal-relay.test.ts` and `test-req-002-stamped-presence.test.ts` set `voice: { muted: false }`. No position, so no change | U1 |
| Public interface change | `src/canvas-web/e2e/test-req-002-positional-voices.spec.ts` reads `spatial()` peers by x and z, and compares two reads with `toEqual`. New fields hold the same values in both reads | U3 |
| Output change | `src/canvas-web/e2e/test-req-003-voice-mesh.spec.ts` and `src/canvas-web/src/test-req-003-voice-mesh.test.ts`. Their pages stay within one viewport at zoom 1, so all peers stay in range | U3 |
| New test file | none found. The `board-model` and `canvas-web` vitest globs and the Playwright `testDir` pick up new tests | U1, U2, U3 |
| Workflow job or step edit | none found. CI jobs stay as they are | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/board-model/src/presence.ts, src/board-model/src/index.ts | 53a38e8 | U1 |
| src/canvas-web/src/range.ts | new | U2 |
| src/canvas-web/src/voice.ts, src/canvas-web/src/App.tsx | 4b52eac | U3 |
| src/canvas-web/e2e/test-req-003-range-mesh.spec.ts | new | U3 |
| src/board-model/docs/ | 53a38e8 | U4 |
| src/canvas-web/docs/, docs/ | 4b52eac | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 voice position | none | src/board-model/src/presence.ts, src/board-model/test/test-req-001-voice-position.test.ts | 1 | - | none |
| U2 range rules | none | src/canvas-web/src/range.ts, src/canvas-web/src/test-req-002-range-rules.test.ts | 1 | - | none |
| U3 range mesh | U1 voice position, U2 range rules | src/canvas-web/src/voice.ts, src/canvas-web/src/App.tsx, src/canvas-web/e2e/test-req-003-range-mesh.spec.ts | 2 | It needs the schema and the rules | port:1234, port:5173 |
| U4 living docs | U3 range mesh | src/board-model/docs/, src/canvas-web/docs/, src/*/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Awareness delivers each position to both ends within 500 ms | An offer goes unanswered until the next move |
| A-002 | Zoom at 0.5 lets one viewport place cursors 2500 units apart | The test pans the camera |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
