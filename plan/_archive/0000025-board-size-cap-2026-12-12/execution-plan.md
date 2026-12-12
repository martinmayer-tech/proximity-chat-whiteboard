# Execution Plan - Board size cap

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000025-board-size-cap
**Version:** 0.11.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-size-check.md](requirements/req-001-size-check.md) | The size check on a board and an update |
| [req-002-size-refusal.md](requirements/req-002-size-refusal.md) | The server refuses a growing update past the cap |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Security | Largest stored board | At most 4 MiB | Vitest, REQ-002 with a small cap |
| NFR-002 | Performance | Check time per update below 3/4 of the cap | Under 1 ms on average over 1000 updates | Vitest, REQ-001 |

## API Summary

No HTTP API change. No OpenAPI spec applies. The WebSocket gains close code 4413 with reason `board-too-large`.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| WebSocket | `ws://{host}:1234` | Closes with 4413 `board-too-large` on a growing update past the cap | sync-server |

## Data Model Summary

No schema change. Each stored board state stays at most 4 MiB.

## Component Interactions

```mermaid
flowchart LR
    C[Client update] --> B[beforeSync hook]
    B --> S[createSizeCap allows]
    S -->|yes| A[Apply and store]
    S -->|no| R[Close 4413 and log once]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | `src/sync-server/test/test-req-002-sync-server.test.ts` and `test-req-001-durable-boards.test.ts` send small boards, under the cap | U2 |
| New test file | `src/sync-server/test/test-req-001-size-check.test.ts` and `test-req-002-size-refusal.test.ts`. The vitest glob picks them up | U1, U2 |
| Workflow job or step edit | none found | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/limits.ts | 53a38e8 | U1 |
| src/sync-server/src/server.ts | 53a38e8 | U2 |
| src/sync-server/docs/, docs/ | 3c2e2d5 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 size check | none | src/sync-server/src/limits.ts, src/sync-server/test/test-req-001-size-check.test.ts | 1 | The hook needs the check | none |
| U2 size refusal | U1 size check | src/sync-server/src/server.ts, src/sync-server/test/test-req-002-size-refusal.test.ts | 2 | It calls the check | none |
| U3 living docs | U2 size refusal | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A refused client retries with backoff | More CPU on a full board |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
