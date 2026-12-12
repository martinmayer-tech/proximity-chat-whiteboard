# Execution Plan - MCP client hardening

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000044-mcp-client-hardening
**Version:** 0.26.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-no-redirects.md](requirements/req-001-no-redirects.md) | No redirects |
| [req-002-body-errors.md](requirements/req-002-body-errors.md) | Body errors |
| [req-003-reply-before-exit.md](requirements/req-003-reply-before-exit.md) | Reply before exit |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | integrity | No success result for a body of the wrong shape | 0 false successes | REQ-002 AC-2 and AC-3 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| MCP over stdio | `list_notes`, `add_note`, `update_note`, `delete_note` | New code `bad-response`, and `http-3xx` for redirects | 0000044 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    T[tool call] --> C[board client]
    C -->|redirect manual| S[note routes]
    S -->|3xx| E1[http-status]
    S -->|stalled body| E2[unreachable]
    S -->|wrong shape| E3[bad-response]
    I[stdin end] -->|wait for calls| X[exit 0]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | A 3xx no longer follows. No existing test sends one | U1 |
| New test file | `src/agent-mcp/test/test-req-001-no-redirects.test.ts` to `test-req-003-reply-before-exit.test.ts` | U1 to U3 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/agent-mcp/src/board-client.ts | abe2b8a | U1, U2 |
| src/agent-mcp/src/tools.ts | abe2b8a | U3 |
| src/agent-mcp/src/main.ts | abe2b8a | U3 |
| docs/ | abe2b8a | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 no redirects | none | src/agent-mcp/src/board-client.ts, src/agent-mcp/test/test-req-001-no-redirects.test.ts | 1 | Same file as U2 | board-client.ts |
| U2 body errors | U1 no redirects | src/agent-mcp/src/board-client.ts, src/agent-mcp/test/test-req-002-body-errors.test.ts | 2 | Same file as U1 | board-client.ts |
| U3 reply before exit | U2 body errors | src/agent-mcp/src/tools.ts, src/agent-mcp/src/main.ts, src/agent-mcp/test/test-req-003-reply-before-exit.test.ts | 3 | It runs the built client | none |
| U4 living docs | U3 reply before exit | src/agent-mcp/docs/, src/agent-mcp/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Node's `fetch` returns a 3xx as it is with `redirect: "manual"` | REQ-001 AC-1 reads another code |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
