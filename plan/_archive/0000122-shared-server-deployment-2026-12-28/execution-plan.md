# Execution Plan - Shared server deployment

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000122-shared-server-deployment
**Version:** 0.86.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-shared-stack.md](requirements/req-001-shared-stack.md) | Shared stack |
| [req-002-setup-script.md](requirements/req-002-setup-script.md) | Setup script and guide |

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
    B[Browser] -->|HTTPS| C[Shared Caddy]
    C -->|chat host| P[proximity-server]
    C -->|media host| L[LiveKit]
    B -->|UDP 7882 or TCP 7881| L
    B -->|TURN| T[Shared coturn]
    T -->|one allowed address| L
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New CI job | `src/canvas-web/src/test-req-002-protected-main.test.ts` | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| plan/current/server-notes.md | this commit | U1, U2 |
| docker-compose.yml | main after PR 111 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 stack | none | deploy/shared-server/ | 1 | none | none |
| U2 script | none | deploy/shared-server/setup-keycloak.sh | 1 | none | none |
| U3 rehearsal | none | deploy/shared-server/rehearsal/, .github/ | 1 | none | none |
| U4 docs | U1 stack, U2 script, U3 rehearsal | docs/, guide | 2 | It documents what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The server runs the current files of Event Storming | the steps need a change on the day |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
