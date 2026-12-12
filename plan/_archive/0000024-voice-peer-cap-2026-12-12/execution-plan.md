# Execution Plan - Voice peer cap

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000024-voice-peer-cap
**Version:** 0.10.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-link-cap-rule.md](requirements/req-001-link-cap-rule.md) | The pure mutual nearest rule with a cap |
| [req-002-capped-mesh.md](requirements/req-002-capped-mesh.md) | The voice mesh links and answers by the rule |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Links per browser in any crowd | At most 8 | Vitest, REQ-001 AC-1 |
| NFR-002 | Performance | `meshLinks` for 50 voice peers | Under 1 ms on average over 100 calls | Vitest, REQ-001 |

## API Summary

No HTTP API change. No OpenAPI spec applies. The awareness state does not change.

## Data Model Summary

No data change. `canvas-web` holds its link set and cap in memory.

## Component Interactions

```mermaid
flowchart LR
    A[Awareness voice positions] --> R[range.ts meshLinks]
    R -->|open or close| L[Peer links]
    O[Offer from a peer] --> R
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | `src/canvas-web/e2e/test-req-003-range-mesh.spec.ts` and `test-req-003-voice-mesh.spec.ts` use 2 pages, under the cap, so links stay as before | U2 |
| Output change | `src/canvas-web/src/test-req-002-range-rules.test.ts` covers `keepLink`, which stays unchanged | U1 |
| New test file | `src/canvas-web/src/test-req-001-link-cap-rule.test.ts` and `e2e/test-req-002-capped-mesh.spec.ts`. The vitest glob and the Playwright `testDir` pick them up | U1, U2 |
| Workflow job or step edit | none found | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/range.ts | 0b51c0f | U1 |
| src/canvas-web/src/voice.ts | 0b51c0f | U2 |
| src/canvas-web/src/App.tsx | ecc6e11 | U2 |
| src/canvas-web/docs/, docs/ | bdfdcce | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 link cap rule | none | src/canvas-web/src/range.ts, src/canvas-web/src/test-req-001-link-cap-rule.test.ts | 1 | The mesh needs the rule | none |
| U2 capped mesh | U1 link cap rule | src/canvas-web/src/voice.ts, src/canvas-web/src/App.tsx, src/canvas-web/e2e/test-req-002-capped-mesh.spec.ts | 2 | It calls the rule | port:1234, port:5173 |
| U3 living docs | U2 capped mesh | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Awareness gives each end the same positions within 500 ms | An offer waits for the next update |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
