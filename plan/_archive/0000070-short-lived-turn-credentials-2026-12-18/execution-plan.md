# Execution Plan - Short-lived TURN credentials

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000070-short-lived-turn-credentials
**Version:** 0.56.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-credential-route.md](requirements/req-001-credential-route.md) | Credential route |
| [req-002-page-fetch.md](requirements/req-002-page-fetch.md) | Page fetch |
| [req-003-relay-secret.md](requirements/req-003-relay-secret.md) | Relay secret |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | latency | The credential fetch gives up | 5 seconds | REQ-002 AC-2 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/turn-credentials | Mint short-lived TURN credentials | 0000070 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    P[page] -->|GET turn-credentials| S[sync-server]
    S -->|HMAC with TURN_SECRET| P
    P -->|TURN allocate| T[coturn]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | `src/sync-server/test/test-req-001-listen-settings.test.ts`, `src/sync-server/test/test-req-002-issuer-settings.test.ts` read the settings schema | U1 |
| New test file | `src/sync-server/test/test-req-001-turn-credentials.test.ts`, `src/canvas-web/src/test-req-002-turn-fetch.test.ts` | U1 to U2 |
| Workflow job or step edit | `.github/workflows/app-ci.yml` relay job | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/settings.ts | 5622df1 | U1 |
| src/sync-server/src/server.ts | 3714b99 | U1 |
| src/sync-server/src/turn-credentials.ts | new | U1 |
| src/canvas-web/src/voice.ts | 9d36647 | U2 |
| docker-compose.yml | 44e4d3e | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 credential route | none | src/sync-server/src/ | 1 | One server unit | server.ts |
| U2 page fetch | U1 credential route | src/canvas-web/src/ | 2 | It calls the route | voice.ts |
| U3 relay secret | U2 page fetch | docker-compose.yml, src/canvas-web/playwright.turn.config.ts, .github/workflows/app-ci.yml | 3 | It needs both | none |
| U4 living docs | U3 relay secret | src/sync-server/docs/, src/canvas-web/docs/, component.yml files, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | coturn 4.6 accepts `--use-auth-secret` with `--static-auth-secret` | the relay suite fails |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
