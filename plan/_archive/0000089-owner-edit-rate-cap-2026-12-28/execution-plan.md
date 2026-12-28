# Execution Plan - Owner edit rate cap

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000089-owner-edit-rate-cap
**Version:** 0.79.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-owner-limits.md](requirements/req-001-owner-limits.md) | Owner limits |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

No route changes. The 429 answer now also covers the owner limits.

## Data Model Summary

No table changes.

## Component Interactions

```mermaid
flowchart LR
    C[Agent call] --> T{Token cap}
    T --> O{Owner cap}
    O --> M[Membership check]
    M --> B{Byte budget}
    B --> E[Copy, change, and apply]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Rate check | `src/sync-server/test/test-req-001-api-rules.test.ts` | U1 |
| Edit guards | `src/sync-server/test/test-req-001-acknowledged-edits.test.ts` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts | afbcc4b | U1 |
| src/sync-server/src/board-routes.ts | afbcc4b | U1 |
| src/sync-server/src/agent-edit.ts | afbcc4b | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 owner limits | none | src/sync-server/src/, src/sync-server/test/ | 1 | U2 documents it | none |
| U2 docs | U1 owner limits | src/sync-server/docs/, src/agent-mcp/docs/, docs/, product.yml | 2 | It documents what U1 built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Agents of one person need under 60 calls a second | an owner sees 429 and must slow down |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
