# Design - 0000077-board-history-compaction

## Feature
- Problem: Yjs tombstones grow server heap and stored state on busy boards without a limit.
- Adoption mode: standard-iterative (signal: `src/` holds four components and sixty-one archived runs)
- Feature ID: 0000077-board-history-compaction
- Discovery: see `plan/current/discovery.md`
- Version: 0.62.0 (minor: new close code and table, no breaking API change)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 5 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0077 (human decision) and ADR-0078.
- Integrations: close code 4409 `board-reset`.

## Architecture Layer
- `board-model` adds `rebuildBoard`, `historyRatio`, `retiredClocks`, `holdsRetired`, and `reapplyNotes`. All are pure Yjs functions.
- `sync-server` adds `history.ts`. It checks the ratio after each store and runs the reset steps in ADR-0078.
- `beforeSync` refuses retired updates and updates during a reset with 4409.
- Event streams for a reset board close with 4409.
- `canvas-web` recreates the sync on 4409 and reapplies local notes. A banner reports the count.
- The soak clients recover the same way. The soak adds the flat-heap check and a reset count.
- NFR: the last-quarter mean heap stays within 4 MiB of the second-quarter mean in the soak.
- Latency: a reset blocks updates for under 1 second.
- Security: data class internal. The archive holds board content under the same access as `board_documents`. No secret.
- Cost boundary: one archive row per reset.

## Engineering Layer
- Stack: unchanged.
- Components: `board-model`, `sync-server`, `canvas-web`.
- Data ownership: `sync-server` owns `board_documents` and `board_history_archive`.
- Configuration: `HISTORY_RATIO` (default 4), `HISTORY_FORCE_RATIO` (default 8), `HISTORY_MIN_BYTES` (default 65536), `HISTORY_QUIET_MS` (default 2000).
- Migration: `0003-create-board-history-archive.sql`, additive. Proposal at `src/sync-server/docs/migrations/proposed-board-history-archive.md`.
- Dependency order: `board-model`, then `sync-server`, then `canvas-web`, then docs.
- Deployment: unchanged.
- API versioning: unchanged. The close code adds to the WebSocket contract.

## Component Paths
- src/board-model/
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- product.yml
- quirks.md
- CHANGELOG.md

## Scope
- In: reset, archive, stale refusal, client recovery, soak check.
- Out: archive restore tool, undo across a reset.
- Deferred: backlog 0000079 and 0000080.

## Assumptions
- A reset of a 300-note board takes under 1 second - impact if wrong: clients see a longer reconnect.

## Risks
- A recovery bug loses note changes. Likelihood medium, impact high. Mitigation: tests for offline, online, and mid-edit closes, and the archive.
- Refusal misfires on a valid client and loops reconnects. Likelihood low, impact high. Mitigation: unit tests on the clock check, and recovery always builds a fresh document.

## Dependencies
- Upstream: none.
- Downstream: agent WebSocket clients see 4409 and must reload.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - board rebuild | ravintio-implement | Pure functions with unit tests |
| REQ-002 - reset and archive | ravintio-implement | Integration tests against PostgreSQL |
| REQ-003 - stale refusal | ravintio-implement | Unit and integration tests |
| REQ-004 - client recovery | ravintio-implement | Unit tests and the soak |
| REQ-005 - flat heap soak | ravintio-implement | The soak suite |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 01:25 PM UTC
