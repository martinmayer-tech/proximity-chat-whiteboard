# Execution Plan - Startup settings

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000045-startup-settings
**Version:** 0.27.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-listen-settings.md](requirements/req-001-listen-settings.md) | Listen settings |
| [req-002-issuer-settings.md](requirements/req-002-issuer-settings.md) | Issuer settings |
| [req-003-build-settings.md](requirements/req-003-build-settings.md) | Build settings |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | No blank setting widens what the server listens on | 127.0.0.1 by default | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | - | Settings only. The routes keep their contract | 0000045 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    E[process env] --> R[readSettings]
    R -->|blank means unset| D[defaults]
    R -->|bad value| X[exit 1]
    R --> A[token check, issuer with or without slash]
    B[build env] --> P[page settings, blank means unset]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | `main.ts` reads settings through `readSettings`. The startup tests run `main.ts` as before | U1 |
| New test file | `src/sync-server/test/test-req-001-listen-settings.test.ts`, `test-req-002-issuer-settings.test.ts`, `src/canvas-web/src/test-req-003-build-settings.test.ts` | U1 to U3 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/main.ts | 5656b28 | U1, U2 |
| src/sync-server/src/auth.ts | 5656b28 | U2 |
| src/canvas-web/src/sync.ts | 5656b28 | U3 |
| src/canvas-web/Dockerfile | 5656b28 | U3 |
| docs/ | 5656b28 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 listen settings | none | src/sync-server/src/settings.ts, src/sync-server/src/main.ts, src/sync-server/test/test-req-001-listen-settings.test.ts | 1 | U2 edits the same module | settings.ts |
| U2 issuer settings | U1 listen settings | src/sync-server/src/settings.ts, src/sync-server/src/auth.ts, src/sync-server/test/test-req-002-issuer-settings.test.ts | 2 | Same module as U1 | settings.ts |
| U3 build settings | U2 issuer settings | src/canvas-web/src/settings.ts, src/canvas-web/src/sync.ts, src/canvas-web/src/auth.ts, src/canvas-web/Dockerfile, src/canvas-web/src/test-req-003-build-settings.test.ts | 3 | One unit at a time inline | none |
| U4 living docs | U3 build settings | src/sync-server/docs/, src/canvas-web/docs/, component.yml files, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Only tests set `PORT=0`, to get a free port | None, since 0 stays allowed |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
