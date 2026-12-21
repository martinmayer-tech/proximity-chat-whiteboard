# Execution Plan - Unit test gaps

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000087-unit-test-gaps
**Version:** 0.70.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-page-tests.md](requirements/req-001-page-tests.md) | Page tests |
| [req-002-startup-tests.md](requirements/req-002-startup-tests.md) | Startup tests |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | quality | Each named file reaches 80% lines | 80% | V8 coverage |

## API Summary

No route change.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    M[sync-server main.ts] --> S[startup.ts decisions]
    T1[tests] --> S
    A[agent-mcp main.ts] --> R[run with fakes]
    T2[tests] --> R
    T3[tests] --> P[auth.ts and sync.ts]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/canvas-web/src/test-req-001-page-auth.test.ts` | U1 |
| New test file | `src/canvas-web/src/test-req-001-page-sync.test.ts` | U1 |
| New test file | `src/sync-server/test/test-req-002-startup.test.ts` | U2 |
| New test file | `src/agent-mcp/test/test-req-002-run.test.ts` | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/auth.ts | 9d6cf47 | U1 |
| src/canvas-web/src/sync.ts | 9d6cf47 | U1 |
| src/sync-server/src/main.ts | 9d6cf47 | U2 |
| src/agent-mcp/src/main.ts | 9d6cf47 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 page tests | none | src/canvas-web/src/ tests | 1 | none | none |
| U2 server startup | none | src/sync-server/src/main.ts, src/sync-server/src/startup.ts, src/sync-server/test/ | 1 | none | none |
| U3 agent startup | none | src/agent-mcp/src/main.ts, src/agent-mcp/test/ | 1 | none | none |
| U4 floors and docs | U1 page tests, U2 server startup, U3 agent startup | vitest configs, docs/, src/*/docs/, product.yml | 2 | It measures what the units built | coverage floors |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Startup behaviour stays the same after the move | the e2e and compose jobs fail |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
