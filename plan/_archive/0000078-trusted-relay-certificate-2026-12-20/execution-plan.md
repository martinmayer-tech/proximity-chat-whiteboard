# Execution Plan - Trusted relay certificate

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000078-trusted-relay-certificate
**Version:** 0.63.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-trusted-relay-certificate.md](requirements/req-001-trusted-relay-certificate.md) | Trusted relay certificate |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | The CA key does not outlive signing | key file absent after the script | test reads the script |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000078 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    S[test-relay-certs.sh] --> C[coturn certificate]
    S --> N[(NSS store)]
    N --> B[Chromium]
    B -->|TURN over TLS| C
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/canvas-web/src/test-req-001-trusted-relay-certificate.test.ts` | U1 |
| Workflow job or step edit | `src/canvas-web/src/test-req-002-tls-relay.test.ts` reads `openssl req` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| .github/workflows/app-ci.yml | f8e17f6 | U1 |
| src/canvas-web/playwright.turn.config.ts | 52fa4e3 | U1 |
| src/canvas-web/scripts/test-relay-certs.sh | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 trusted certificate | none | .github/workflows/app-ci.yml, src/canvas-web/ | 1 | One unit | none |
| U2 living docs | U1 trusted certificate | docs/, src/canvas-web/docs/, product.yml | 2 | It describes what the unit built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Chromium checks TURN TLS against the NSS store | the TLS run fails |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
