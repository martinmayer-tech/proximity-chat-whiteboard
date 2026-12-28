# Execution Plan - Registration policy

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000096-registration-policy
**Version:** 0.77.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-account-policy.md](requirements/req-001-account-policy.md) | Account policy |
| [req-002-local-accounts.md](requirements/req-002-local-accounts.md) | Local accounts |
| [req-003-sign-up-return.md](requirements/req-003-sign-up-return.md) | Sign-up return |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

No route changes.

## Data Model Summary

No table changes. Keycloak keeps its own data in a new volume.

## Component Interactions

```mermaid
flowchart LR
    A[First tab: register] --> K[Keycloak]
    K -->|mail| I[Inbox]
    I -->|mail link, second tab| K
    K -->|authentication_expired| A
    A -->|sign-in again, once| K
    K -->|code| B[Invited board]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Realm fields | `src/sync-server/test/test-req-003-stack-keycloak.test.ts` | U1 |
| Error callback | `src/canvas-web/src/test-req-001-renewal-identity.test.ts` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| deploy/keycloak/whiteboard-realm.json | 20c559b | U1 |
| docker-compose.yml | 20c559b | U1 |
| src/canvas-web/src/auth.ts | 20c559b | U2 |
| .github/workflows/app-ci.yml | 20c559b | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 realm and Compose | none | deploy/, docker-compose.yml, src/sync-server/test/ | 1 | U2 needs the mail step | none |
| U2 sign-up return | U1 realm and Compose | src/canvas-web/ | 2 | It runs against the new realm | none |
| U3 CI and docs | U2 sign-up return | .github/workflows/, docs/, src/canvas-web/docs/, src/sync-server/docs/, product.yml | 3 | It documents what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Compose serves local use | entry 0000105 adds the production profile |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
