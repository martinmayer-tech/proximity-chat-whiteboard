# Execution Plan - Agent token page

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000033-agent-token-page
**Version:** 0.51.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-token-cors.md](requirements/req-001-token-cors.md) | Token cross-origin answers |
| [req-002-token-panel.md](requirements/req-002-token-panel.md) | Token panel |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | The panel shows a new token once and never stores it | token shown once | REQ-002 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| `OPTIONS /api/v1/agent-tokens` | `OPTIONS /api/v1/agent-tokens/{id}` | none | 0000033 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    P[token panel] --> C[token client]
    C -->|preflight| S[sync-server token routes]
    C -->|GET, POST, DELETE with bearer| S
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | two OPTIONS operations | U1 |
| New test file | `src/sync-server/test/test-req-001-token-cors.test.ts`, `src/canvas-web/src/test-req-002-token-client.test.ts` | U1 to U2 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/token-routes.ts | 99609a8 | U1 |
| src/canvas-web/src/App.tsx | 99609a8 | U2 |
| docs/ | 99609a8 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 token cross-origin answers | none | src/sync-server/src/token-routes.ts, src/sync-server/docs/openapi.yaml | 1 | One unit | none |
| U2 token panel | U1 token cross-origin answers | src/canvas-web/src/agent-tokens.ts, src/canvas-web/src/TokenPanel.tsx, src/canvas-web/src/csp.ts, src/canvas-web/src/App.tsx | 2 | After REQ-001 | none |
| U3 living docs | U2 token panel | src/sync-server/docs/, src/sync-server/component.yml, src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The sync HTTP origin matches its WebSocket host and port | the client would call the wrong origin |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
