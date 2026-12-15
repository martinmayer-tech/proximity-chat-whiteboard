# Execution Plan - Keycloak feature tests

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000066-keycloak-feature-tests
**Version:** 0.52.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-token-panel-keycloak.md](requirements/req-001-token-panel-keycloak.md) | Token panel with Keycloak |
| [req-002-offline-copy-keycloak.md](requirements/req-002-offline-copy-keycloak.md) | Offline copy with Keycloak |
| [req-003-signed-in-voice.md](requirements/req-003-signed-in-voice.md) | Signed-in voice |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | reliability | Each test uses its own Keycloak users | no shared sign-in between workers | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000066 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    G[global setup] -->|users| K[Keycloak]
    T[tests] -->|sign in| K
    T --> P[page]
    P --> S[sync-server]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none | U1 |
| New test file | `src/canvas-web/e2e-auth/test-req-001-token-panel.spec.ts`, `src/canvas-web/e2e-auth/test-req-002-offline-copy.spec.ts`, `src/canvas-web/e2e-auth/test-req-003-signed-in-voice.spec.ts` | U1 to U3 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/e2e-auth/global-setup.ts | 8dd81d7 | U1 |
| src/canvas-web/playwright.auth.config.ts | 8dd81d7 | U1 |
| docs/ | 8dd81d7 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 token panel with keycloak | none | src/canvas-web/e2e-auth/test-req-001-token-panel.spec.ts, src/canvas-web/e2e-auth/global-setup.ts, src/canvas-web/playwright.auth.config.ts | 1 | After setup | global-setup.ts |
| U2 offline copy with keycloak | U1 token panel with keycloak | src/canvas-web/e2e-auth/test-req-002-offline-copy.spec.ts | 2 | After setup | global-setup.ts |
| U3 signed-in voice | U2 offline copy with keycloak | src/canvas-web/e2e-auth/test-req-003-signed-in-voice.spec.ts | 3 | After setup | global-setup.ts |
| U4 living docs | U3 signed-in voice | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Keycloak signs a second tab in through its session cookie | the own-tab test would need a second sign-in |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
