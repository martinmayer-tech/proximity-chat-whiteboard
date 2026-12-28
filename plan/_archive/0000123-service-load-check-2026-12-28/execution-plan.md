# Execution Plan - Service load check

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000123-service-load-check
**Version:** 0.87.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-twenty-voices.md](requirements/req-001-twenty-voices.md) | Twenty voices |
| [req-002-shared-limits.md](requirements/req-002-shared-limits.md) | Shared limits |
| [req-003-sizing-guide.md](requirements/req-003-sizing-guide.md) | Sizing guide and review |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

No change of a route or a message.

## Data Model Summary

Kept messages gain a byte limit.

## Component Interactions

```mermaid
flowchart LR
    A[4 pages, 5 people each] -->|token and ticket| P[proximity-server]
    A <-->|audio| L[LiveKit]
    M[Load check] -->|reads processor and memory| P
    M -->|reads processor and memory| L
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New CI step | `src/sync-server/test/test-req-001-mutation-gate.test.ts` reads the workflow | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/proximity-client/e2e/stack.ts | main after PR 112 | U1 |
| .github/workflows/app-ci.yml | main after PR 112 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 load check | none | src/proximity-client/, .github/ | 1 | none | none |
| U2 limits | none | src/proximity-server/, src/proximity-client/src/ | 1 | none | none |
| U3 docs | U1 load check, U2 limits | docs/, sizing page | 2 | It documents what the check measured | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | One LiveKit process on one machine carries 20 people | the docs name the real limit |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
