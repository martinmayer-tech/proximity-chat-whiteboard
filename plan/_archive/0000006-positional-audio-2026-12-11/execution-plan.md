# Execution Plan - Positional audio

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000006-positional-audio
**Version:** 0.6.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-spatial-mapping.md](requirements/req-001-spatial-mapping.md) | The pure mapping from cursors to audio positions and gain |
| [req-002-positional-voices.md](requirements/req-002-positional-voices.md) | One HRTF panner per remote voice at its cursor |
| [req-003-e2e-context-cleanup.md](requirements/req-003-e2e-context-cleanup.md) | Each e2e test closes its browser contexts |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | A remote cursor move reaches its panner target | Within 200 ms on localhost | Playwright test, REQ-002 |
| NFR-002 | Usability | Level difference between ears from 2 to 8 kHz for a voice 600 units to one side | At least 6 dB | Playwright level probe, REQ-002 AC-1 |
| NFR-003 | Usability | Level drop from 300 to 1200 world units | At least 9 dB | Playwright level probe, REQ-002 AC-2 |
| NFR-004 | Reliability | Live browser contexts per e2e worker | At most 6 | Helper check, REQ-003 |

## API Summary

No API change. No OpenAPI spec applies.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /healthz | Returns `ok` | sync-server |

## Data Model Summary

No stored data change. The audio graph lives in browser memory only.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Audio graph | canvas-web, in memory | context, master gain | one per page in voice |
| Panner | canvas-web, in memory | peer client id, position | one per remote voice |

## Component Interactions

```mermaid
flowchart LR
    W[WebRTC stream from peer] --> S[MediaStreamAudioSourceNode]
    S --> P[HRTF PannerNode at peer cursor]
    P --> G[Master gain]
    G --> D[Speakers]
    A[Awareness cursors] -->|positions| P
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | `src/canvas-web/e2e/test-req-003-voice-mesh.spec.ts` AC-2 read `audioEnergy` from `__voice.peers()`. With the audio element muted, that energy reads 0, so the test now compares output levels from `__voice.levels()` | U2 |
| Public interface change | `__voice` gains `spatial()` and `levels()`. `src/canvas-web/src/test-req-003-voice-mesh.test.ts` covers pure helpers only, so none found there | U2 |
| Shared fixture change | every spec in `src/canvas-web/e2e/` and `src/canvas-web/e2e-auth/test-req-003-signed-in-cursors.spec.ts` opens contexts with `browser.newContext()` | U3 |
| New test file | none found. The vitest and Playwright globs pick up new tests | U1, U2 |
| Workflow job or step edit | none found. CI jobs stay as they are | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/spatial.ts | new | U1 |
| src/canvas-web/src/voice.ts, src/canvas-web/src/App.tsx | 53a38e8 | U2 |
| src/canvas-web/e2e/ | 53a38e8 | U3 |
| src/canvas-web/e2e-auth/ | 01f1045 | U3 |
| src/canvas-web/e2e/boards.ts | new | U3 |
| src/canvas-web/docs/, src/canvas-web/component.yml, docs/ | 53a38e8 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 spatial mapping | none | src/canvas-web/src/spatial.ts, src/canvas-web/src/test-req-001-spatial-mapping.test.ts | 1 | - | none |
| U3 e2e cleanup | none | src/canvas-web/e2e/, src/canvas-web/e2e-auth/ | 1 | - | port:1234, port:5173 |
| U2 positional voices | U1 spatial mapping, U3 e2e cleanup | src/canvas-web/src/voice.ts, src/canvas-web/src/App.tsx, src/canvas-web/e2e/test-req-002-positional-voices.spec.ts | 2 | It needs the mapping and the e2e helper | port:1234, port:5173 |
| U4 living docs | U2 positional voices | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Headless Chromium runs HRTF panning on a fake microphone stream | The test falls back to equal-power panning |
| A-002 | A level probe can tell left from right on the fake microphone beep | The test sends a page-made tone instead |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
