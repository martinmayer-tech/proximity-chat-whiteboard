# Execution Plan - Proximity service and SDK

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000115-proximity-server
**Version:** 0.84.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-service-sign-in.md](requirements/req-001-service-sign-in.md) | Sign-in and apps |
| [req-002-spaces-and-tickets.md](requirements/req-002-spaces-and-tickets.md) | Spaces and tickets |
| [req-003-live-positions.md](requirements/req-003-live-positions.md) | Live positions |
| [req-004-space-audio.md](requirements/req-004-space-audio.md) | Space audio |
| [req-005-space-messages.md](requirements/req-005-space-messages.md) | Space messages |
| [req-006-proximity-sdk.md](requirements/req-006-proximity-sdk.md) | Proximity SDK |
| [req-007-service-in-ci.md](requirements/req-007-service-in-ci.md) | Service in CI |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

New routes and one socket in `proximity-server`. See `service-contract.md`.

## Data Model Summary

No table. All data is live and in memory.

## Component Interactions

```mermaid
flowchart LR
    P[app page with proximity-client] -->|token, ticket, positions, text| S[proximity-server]
    B[app backend] -->|tickets, removals, agent messages| S
    P <-->|audio| L[LiveKit]
    S -->|remove a participant| L
    L -->|webhook| S
    S --> K[Keycloak keys]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New packages | `src/sync-server/test/test-req-001-mutation-gate.test.ts`, `src/canvas-web/src/test-req-002-protected-main.test.ts` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| .github/workflows/app-ci.yml | main after PR 109 | U6 |
| docker-compose.yml | main after PR 109 | U6 |
| deploy/keycloak/whiteboard-realm.json | main after PR 109 | U6 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 scaffold | none | package files, src/proximity-model/, pnpm-lock.yaml | 1 | The others import it | pnpm-lock.yaml |
| U2 routes | U1 scaffold | src/proximity-server/src/{settings,apps,auth,http,tickets,routes,server,main}.ts and their tests | 2 | none | none |
| U3 live | U1 scaffold | src/proximity-server/src/{spaces,live,messages,limits}.ts and their tests | 2 | none | none |
| U4 audio | U1 scaffold | src/proximity-server/src/audio.ts and its tests | 2 | none | port 7880 |
| U5 SDK | U1 scaffold | src/proximity-client/ | 2 | none | none |
| U6 stack | U2 routes, U3 live, U4 audio, U5 SDK | deploy/, docker-compose.yml, .github/ | 3 | It starts what the others built | none |
| U7 docs | U6 stack | docs/, product.yml, component docs | 4 | It documents what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | One instance is enough for every app | live data needs a shared store |
| A-002 | The apps can send a point in two dimensions | the contract needs a new field |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
