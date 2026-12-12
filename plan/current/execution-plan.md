# Execution Plan - Bundle split

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000029-bundle-split
**Version:** 0.15.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-chunk-groups.md](requirements/req-001-chunk-groups.md) | The chunk groups and the chunk limit |
| [req-002-renderers-on-demand.md](requirements/req-002-renderers-on-demand.md) | No preload of a PixiJS renderer |
| [req-003-split-page-board.md](requirements/req-003-split-page-board.md) | The split built page draws and syncs |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Largest JavaScript chunk | 500 000 bytes or less | Vitest build test, REQ-001 |

## API Summary

No HTTP API change. No OpenAPI spec applies.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | - | - | - |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    I[index.html] --> E[entry chunk]
    I --> R[react chunk]
    I --> S[sync chunk]
    I --> A[auth chunk]
    E -->|on demand| W[PixiJS renderer chunk]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | `test-req-003-bundle-hooks.test.ts` scans every chunk, so it still covers the split files | U1 |
| New test file | `src/canvas-web/src/test-req-001-chunk-groups.test.ts` and `test-req-002-renderers-on-demand.test.ts`. The vitest glob picks them up | U1, U2 |
| New test file | `src/canvas-web/e2e/test-req-003-split-page-board.spec.ts`. The Playwright test folder picks it up | U3 |
| Workflow job or step edit | none found | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/vite.config.ts | 26aa191 | U1 |
| src/canvas-web/e2e/built-page.ts | 26aa191 | U3 |
| src/canvas-web/docs/, docs/ | 26aa191 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 chunk groups | none | src/canvas-web/vite.config.ts, src/canvas-web/src/bundle-report.ts, src/canvas-web/src/test-req-001-chunk-groups.test.ts | 1 | The other units read its build | bundle-report.ts with U2 |
| U2 renderers on demand | U1 chunk groups | src/canvas-web/src/bundle-report.ts, src/canvas-web/src/test-req-002-renderers-on-demand.test.ts | 2 | It extends bundle-report.ts | bundle-report.ts with U1 |
| U3 split page board | U1 chunk groups | src/canvas-web/e2e/test-req-003-split-page-board.spec.ts | 3 | It tests the split build | none |
| U4 living docs | U3 split page board | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Rolldown keeps the group name at the start of each chunk file name | The tests match on module content instead |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
