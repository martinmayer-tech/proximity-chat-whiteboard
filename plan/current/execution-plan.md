# Execution Plan - Presence ownership

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000042-presence-ownership
**Version:** 0.23.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-malformed-presence.md](requirements/req-001-malformed-presence.md) | Malformed states drop quietly |
| [req-002-client-id-ownership.md](requirements/req-002-client-id-ownership.md) | Client id ownership |
| [req-003-agents-out-of-voice.md](requirements/req-003-agents-out-of-voice.md) | Agents out of voice |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | operability | No awareness message makes the server print a stack trace | 0 traces | REQ-001 AC-3 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| WebSocket | ws://{host}:1234 | Awareness ids stay with their first holder, and agents carry no voice | 0000042 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    C[client] -->|awareness| H[beforeHandleAwareness]
    H -->|id held elsewhere| D[drop other-client]
    H -->|not an object| M[drop malformed]
    H -->|agent| N[voice null]
    H --> A[awareness]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | `stampPresence` takes `unknown`. Existing callers pass objects | U1 |
| Output change | Agents show `voice` null. No existing test reads an agent's voice | U3 |
| New test file | `src/board-model/test/test-req-001-malformed-presence.test.ts`, `src/sync-server/test/test-req-001-malformed-presence.test.ts` to `test-req-003-agents-out-of-voice.test.ts` | U1 to U3 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/board-model/src/presence.ts | 4f57424 | U1 |
| src/sync-server/src/presence.ts | 4f57424 | U1 to U3 |
| src/sync-server/src/signals.ts | 4f57424 | U2, U3 |
| docs/ | 4f57424 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 malformed presence | none | src/board-model/src/presence.ts, src/board-model/test/test-req-001-malformed-presence.test.ts, src/sync-server/test/test-req-001-malformed-presence.test.ts | 1 | U2 and U3 edit the hook after it | none |
| U2 client id ownership | U1 malformed presence | src/sync-server/src/presence.ts, src/sync-server/test/test-req-002-client-id-ownership.test.ts | 2 | Same hook as U3 | presence.ts |
| U3 agents out of voice | U2 client id ownership | src/sync-server/src/presence.ts, src/sync-server/test/test-req-003-agents-out-of-voice.test.ts | 3 | Same hook as U2 | presence.ts |
| U4 living docs | U3 agents out of voice | src/sync-server/docs/, src/board-model/docs/, component.yml files, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Hocuspocus records an id for a connection only when its state applies | REQ-002 AC-3 fails |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
