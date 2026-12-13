# Execution Plan - Voice rebuild gain

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000064-voice-rebuild-gain
**Version:** 0.37.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-rebuild-gain.md](requirements/req-001-rebuild-gain.md) | Rebuild gain |
| [req-002-pacer-drop.md](requirements/req-002-pacer-drop.md) | Pacer drop |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | usability | A rebuilt link gets its range gain before its first track plays | audible voice after a rebuild | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000064 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    O[fresh offer] --> C[close the old link]
    C --> D[drop its queued signals]
    C --> N[open a new link]
    N --> P[place voices]
    P --> G[range gain set]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none. `SignalPacer` gains `drop` | U1 |
| New test file | `src/canvas-web/src/test-req-001-rebuild-gain.test.ts`, `src/canvas-web/src/test-req-002-pacer-drop.test.ts` | U1 to U2 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/voice.ts | 2f11b25 | U1, U2 |
| src/canvas-web/src/signal-pacer.ts | 2f11b25 | U2 |
| docs/ | 2f11b25 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 rebuild gain | none | src/canvas-web/src/voice.ts, src/canvas-web/src/test-req-001-rebuild-gain.test.ts | 1 | Units share `voice.ts`, so they run in order | src/canvas-web/src/voice.ts |
| U2 pacer drop | U1 rebuild gain | src/canvas-web/src/signal-pacer.ts, src/canvas-web/src/voice.ts, src/canvas-web/src/test-req-002-pacer-drop.test.ts | 2 | Units share `voice.ts`, so they run in order | src/canvas-web/src/voice.ts |
| U3 living docs | U2 pacer drop | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The peer's presence is in awareness when its offer arrives | the gain would stay 0 until it arrives. The offerer sends only to peers it sees |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
