# Execution Plan - Failure messages

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000028-failure-messages
**Version:** 0.14.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-notice-rules.md](requirements/req-001-notice-rules.md) | The refusal store, the banner text, and the start limit |
| [req-002-refused-banner.md](requirements/req-002-refused-banner.md) | The refusal banner on the board |
| [req-003-board-start-message.md](requirements/req-003-board-start-message.md) | The board start and stop messages, and the 2D fallback |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Usability | Time from refusal to banner | Under 2 seconds | Playwright, REQ-002 |
| NFR-002 | Accessibility | Each message announces itself | `role="alert"` on the banner and the board message | Playwright, REQ-002 and REQ-003 |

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
    S[sync-server refusal] --> P[Provider onAuthenticationFailed or onClose]
    P --> R[createRefusal store]
    R --> N[connectionNotice]
    W[Socket status] --> N
    N --> B[connection-banner]
    V[BoardView.create] --> T[startWithin 10 s]
    T -->|fails or late| E[board-error]
    L[webglcontextlost] --> E
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | Specs that wait for `connection-banner` to hide still pass, because an accepted page shows no banner | U2 |
| New test file | `src/canvas-web/src/test-req-001-notice-rules.test.ts`. The vitest glob picks it up | U1 |
| New test file | `src/canvas-web/e2e/test-req-002-refused-banner.spec.ts` and `test-req-003-board-start-message.spec.ts`. The Playwright test folder picks them up | U2, U3 |
| Workflow job or step edit | none found | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/sync.ts | 5c37ff6 | U1, U2 |
| src/canvas-web/src/App.tsx, src/canvas-web/src/styles.css | 5c37ff6 | U2, U3 |
| src/canvas-web/src/board-view.ts | 5c37ff6 | U3 |
| src/canvas-web/docs/, docs/ | 5c37ff6 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 notice rules | none | src/canvas-web/src/notices.ts, src/canvas-web/src/test-req-001-notice-rules.test.ts | 1 | The banner and start message use it | none |
| U2 refused banner | U1 notice rules | src/canvas-web/src/sync.ts, src/canvas-web/src/App.tsx, src/canvas-web/src/styles.css, src/canvas-web/e2e/test-req-002-refused-banner.spec.ts | 2 | It reads the store | App.tsx with U3 |
| U3 board start message | U2 refused banner | src/canvas-web/src/App.tsx, src/canvas-web/src/board-view.ts, src/canvas-web/src/styles.css, src/canvas-web/e2e/test-req-003-board-start-message.spec.ts | 3 | It edits App.tsx after U2 | App.tsx with U2 |
| U4 living docs | U3 board start message | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A refused document gets no new connection until the page reloads | The banner stays after a later success, until a reload |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
