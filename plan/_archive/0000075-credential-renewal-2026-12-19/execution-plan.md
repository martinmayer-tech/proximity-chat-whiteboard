# Execution Plan - Credential renewal

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000075-credential-renewal
**Version:** 0.60.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-renewal.md](requirements/req-001-renewal.md) | Renewal |
| [req-002-long-relay-call.md](requirements/req-002-long-relay-call.md) | Long relay call |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | reliability | A failed renewal never drops a live link | links keep their servers | REQ-001 AC-2 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/turn-credentials | Existing. The page now reads `expiresAt` | 0000075 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    V[voice] -->|GET turn-credentials before expiry| S[sync-server]
    V -->|setConfiguration| L[live links]
    L -->|allocation refresh| T[coturn]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | `src/canvas-web/src/test-req-002-turn-fetch.test.ts` reads the source result | U1 |
| New test file | `src/canvas-web/src/test-req-001-credential-renewal.test.ts` | U1 |
| New test file | `src/canvas-web/e2e-turn/test-req-002-long-relay-call.spec.ts` | U2 |
| Workflow job or step edit | `.github/workflows/app-ci.yml` coturn flags | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/turn-credentials.ts | 5d956bb | U1 |
| src/canvas-web/src/voice.ts | c390155 | U1 |
| src/canvas-web/playwright.turn.config.ts | c390155 | U2 |
| .github/workflows/app-ci.yml | c390155 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 renewal | none | src/canvas-web/src/turn-credentials.ts, src/canvas-web/src/voice.ts, src/canvas-web/src/voice-fakes.ts | 1 | One unit | voice.ts |
| U2 long relay call | U1 renewal | src/canvas-web/playwright.turn.config.ts, src/canvas-web/e2e-turn/, .github/workflows/app-ci.yml | 2 | It needs renewal | none |
| U3 living docs | U2 long relay call | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Chromium refreshes a live allocation with credentials from `setConfiguration` | renewal needs an ICE restart |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
