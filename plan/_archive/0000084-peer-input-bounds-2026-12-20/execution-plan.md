# Execution Plan - Peer input bounds

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000084-peer-input-bounds
**Version:** 0.67.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-peer-value-bounds.md](requirements/req-001-peer-value-bounds.md) | Peer value bounds |
| [req-002-agent-response-bounds.md](requirements/req-002-agent-response-bounds.md) | Agent response bounds |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | agent-mcp holds at most 8 MiB of one body | 8 MiB | test with a 9 MiB stream |

## API Summary

No route change.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    P[peer awareness] --> R{readPresence}
    R -->|name cut to 64, id at most 128| W[page]
    N[peer note] --> Q{readNote: position within 1e9}
    Q --> W
    S[sync-server body] --> B{readBody: at most 8 MiB}
    B --> Z{note schema}
    Z --> A[agent]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/board-model/test/test-req-001-peer-value-bounds.test.ts` | U1 |
| New test file | `src/agent-mcp/test/test-req-002-agent-response-bounds.test.ts` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/board-model/src/presence.ts | a5965b8 | U1 |
| src/board-model/src/notes.ts | a5965b8 | U1 |
| src/agent-mcp/src/board-client.ts | a5965b8 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 peer value bounds | none | src/board-model/ | 1 | U2 imports its limit | none |
| U2 agent response bounds | U1 peer value bounds | src/agent-mcp/ | 2 | It reuses the U1 limit | none |
| U3 living docs | U2 agent response bounds | docs/, src/*/docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | No stored note sits past 1e9 | such a note vanishes from the page |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
