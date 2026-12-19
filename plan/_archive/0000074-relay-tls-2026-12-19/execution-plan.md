# Execution Plan - Relay TLS

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000074-relay-tls
**Version:** 0.59.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-relay-protocol.md](requirements/req-001-relay-protocol.md) | Relay protocol |
| [req-002-tls-relay-call.md](requirements/req-002-tls-relay-call.md) | TLS relay call |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | reliability | Without a certificate, Compose keeps the relay as before | coturn starts with `--no-tls` | REQ-002 config test |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000074 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    A[browser A] -->|TURN over TLS 5349| T[coturn]
    T -->|TURN over TLS| B[browser B]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | `src/canvas-web/src/test-req-001-relay-policy.test.ts` reads stats through the fakes | U1 |
| New test file | `src/canvas-web/src/test-req-001-relay-protocol.test.ts` | U1 |
| Workflow job or step edit | `.github/workflows/app-ci.yml` e2e job, read by `src/canvas-web/src/test-req-003-relay-secret.test.ts` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/voice.ts | 5d956bb | U1 |
| src/canvas-web/playwright.turn.config.ts | 5d956bb | U2 |
| docker-compose.yml | 5d956bb | U2 |
| .github/workflows/app-ci.yml | 113f8a6 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 relay protocol | none | src/canvas-web/src/voice.ts | 1 | One unit | voice.ts |
| U2 TLS relay call | U1 relay protocol | src/canvas-web/playwright.turn.config.ts, src/canvas-web/e2e-turn/, docker-compose.yml, .github/workflows/app-ci.yml, .gitignore | 2 | It reads the new stat | none |
| U3 living docs | U2 TLS relay call | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Chromium accepts a self-signed certificate on a TURN TLS server | the suite needs a trusted test certificate |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
