# Execution Plan - Live named cursors

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000004-live-named-cursors
**Version:** 0.4.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-presence-schema.md](requirements/req-001-presence-schema.md) | Presence schema, cursor checks, stamping, and colours in `board-model` |
| [req-002-stamped-presence.md](requirements/req-002-stamped-presence.md) | Awareness stamping and filtering in `sync-server` |
| [req-003-live-cursors.md](requirements/req-003-live-cursors.md) | Sending and drawing named cursors in `canvas-web` |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Cursor relay from one client to a peer, localhost, 95th percentile | Under 100 ms | Vitest integration timing, REQ-002 AC-3 |
| NFR-002 | Load | Cursor updates sent by one page | At most 20 per second | Vitest unit test, REQ-003 AC-3 |
| NFR-003 | Security | Presence state above 1024 bytes reaching peers | Never | Integration test REQ-002 AC-2 |

## API Summary

No HTTP API change. Awareness on the Hocuspocus WebSocket carries the presence schema. No OpenAPI spec applies.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /healthz | Returns `ok` | sync-server |

## Data Model Summary

No table change. Presence lives in memory only.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Presence | sync-server, in memory | user.id, user.name, user.colour, cursor | one per connection on a board |
| Local cursor | canvas-web, in memory | x, y | sent as presence |

## Component Interactions

```mermaid
flowchart LR
    A[canvas-web A] -->|awareness: cursor| S[sync-server]
    S -->|stamped presence| B[canvas-web B]
    S -.->|uses schema| M[board-model]
    B -.->|uses schema| M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Public interface change | `board-model` gains exports. none found in existing tests | U1 |
| Output change | `sync-server` rewrites awareness. none found: no test reads awareness | U2 |
| Output change | The board overlay gains cursor elements. none found: no test reads the overlay children | U3 |
| New test file | none found. The vitest and Playwright globs pick up new tests | U1, U2, U3 |
| Workflow job or step edit | none found. CI jobs stay as they are | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/board-model/src/index.ts | 78477fa | U1 |
| src/board-model/src/presence.ts | new | U1 |
| src/sync-server/src/server.ts, src/sync-server/src/main.ts | 1186bac | U2 |
| src/sync-server/src/presence.ts | new | U2 |
| src/canvas-web/src/board-view.ts | 78477fa | U3 |
| src/canvas-web/src/App.tsx, src/canvas-web/src/sync.ts, src/canvas-web/src/styles.css | 1186bac | U3 |
| src/canvas-web/src/cursors.ts | new | U3 |
| src/canvas-web/e2e/ | 5e093c4 | U3 |
| src/*/docs/, src/*/component.yml, docs/ | 1186bac | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 presence schema | none | src/board-model/src/, src/board-model/test/ | 1 | Both later units import the schema | none |
| U2 stamped presence | U1 presence schema | src/sync-server/src/, src/sync-server/test/ | 2 | The browser test needs the server stamping | port:54329 |
| U3 live cursors | U2 stamped presence | src/canvas-web/src/, src/canvas-web/e2e/ | 3 | It needs the stamped states from U2 | port:1235, port:5173 |
| U4 living docs | U3 live cursors | src/*/docs/, src/*/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Hocuspocus 4.10 runs `beforeHandleAwareness` before peers see an update | A client could spoof a name |
| A-002 | Playwright opens two browser contexts against one board in CI | The two-person test runs in two pages of one context |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
