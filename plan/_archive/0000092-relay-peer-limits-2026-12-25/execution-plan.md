# Execution Plan - Relay peer limits

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000092-relay-peer-limits
**Version:** 0.71.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-relay-peer-limits.md](requirements/req-001-relay-peer-limits.md) | Relay peer limits |
| [req-002-relay-peer-refusal.md](requirements/req-002-relay-peer-refusal.md) | Relay peer refusal |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | No relay permission to a special-use peer | 403 for each | CI relay check |

## API Summary

No route change.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    P[page] -->|CreatePermission| T[coturn]
    T --> L{peer-limits.conf}
    L -->|special-use peer| X[403]
    L -->|public peer| R[relay]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/canvas-web/src/test-req-001-relay-peer-limits.test.ts` | U1 |
| New test file | `src/canvas-web/relay-check/test-req-002-relay-peer-refusal.test.ts` | U2 |
| Compose edit | `src/canvas-web/src/test-req-003-relay-secret.test.ts` reads the compose file | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| docker-compose.yml | fd74504 | U1 |
| .github/workflows/app-ci.yml | fd74504 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 peer limits | none | deploy/turn/, docker-compose.yml, .github/workflows/app-ci.yml | 1 | U2 runs against U1's relay | app-ci.yml |
| U2 relay check | U1 peer limits | src/canvas-web/relay-check/, src/canvas-web/package.json | 2 | It tests U1 | none |
| U3 living docs | U2 relay check | docs/, src/canvas-web/docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | coturn answers 403 to a denied peer | AC-1 of REQ-002 shows the real code in CI |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
