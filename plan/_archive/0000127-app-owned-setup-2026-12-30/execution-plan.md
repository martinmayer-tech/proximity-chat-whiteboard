# Execution Plan - App-owned setup

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000127-app-owned-setup
**Version:** 0.88.1
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-how-it-works.md](requirements/req-001-how-it-works.md) | How it works |
| [req-002-app-owns-setup.md](requirements/req-002-app-owns-setup.md) | The app owns its setup |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

No change.

## Data Model Summary

No change.

## Component Interactions

```mermaid
flowchart LR
    R[Realm file of the app] -->|new server| K[Keycloak]
    S[Script of the app] -->|running server| K
    K --> P[proximity-server accepts the tokens]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Shared server guides | `src/sync-server/test/test-req-001-shared-server.test.ts` reads them | U1 |
| App guide | `src/proximity-client/test/test-req-002-app-guide.test.ts` reads it | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| deploy/shared-server/README.md | main after PR 117 | U1 |
| deploy/shared-server/event-storming.md | main after PR 117 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 guides | none | docs/, deploy/, src/proximity-client/docs/, src/sync-server/test/ | 1 | one small change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The app keeps a realm file and a script of its own | it uses `setup-keycloak.sh`, which stays |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
