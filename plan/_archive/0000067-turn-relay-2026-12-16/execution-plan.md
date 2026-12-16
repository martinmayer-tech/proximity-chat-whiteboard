# Execution Plan - TURN relay

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000067-turn-relay
**Version:** 0.53.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-relay-policy.md](requirements/req-001-relay-policy.md) | Relay policy |
| [req-002-relay-call.md](requirements/req-002-relay-call.md) | Relay call |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | reliability | Without the setting, voice keeps every path type | calls connect through a relay | REQ-002 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000067 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    A[browser A] -->|media| T[coturn relay]
    T -->|media| B[browser B]
    A -.->|signals| S[sync-server]
    S -.-> B
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | `VITE_ICE_POLICY` build setting | U1 |
| New test file | `src/canvas-web/src/test-req-001-relay-policy.test.ts`, `src/canvas-web/e2e-turn/test-req-002-relay-call.spec.ts` | U1 to U2 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/voice.ts | 2066811 | U1 |
| docker-compose.yml | 2066811 | U2 |
| docs/ | 2066811 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 relay policy | none | src/canvas-web/src/voice.ts, src/canvas-web/src/settings.ts, src/canvas-web/src/env.d.ts | 1 | One unit | voice.ts |
| U2 relay call | U1 relay policy | docker-compose.yml, src/canvas-web/playwright.turn.config.ts, src/canvas-web/e2e-turn/test-req-002-relay-call.spec.ts, .github/workflows/app-ci.yml | 2 | After REQ-001 | voice.ts |
| U3 living docs | U2 relay call | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | coturn relays on 127.0.0.1 in CI | the relay suite would need host networking |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
