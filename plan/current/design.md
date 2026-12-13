# Design - 0000057-durable-stores

## Feature
- Problem: an unload drops a store that failed in a short outage, and a stop during an outage exits 0.
- Adoption mode: standard-iterative (signal: `src/` holds four components and twenty-eight archived runs)
- Feature ID: 0000057-durable-stores
- Discovery: see `plan/current/discovery.md`
- Version: 0.29.0 (`sync-server` 0.19.0)

## Product Layer
- User stories: US-001 to US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0005 stores a board 2 seconds after its last edit. Hocuspocus 4.10 owns the store queue.
- Integrations: none.

## Architecture Layer
- Store tracking: the server wraps the board store. A failed store adds the board to an unstored set and logs `store failed` as JSON. A store that succeeds removes it (ADR-0038).
- Unload guard: a `beforeUnloadDocument` hook refuses to unload an unstored board while the server runs, so Hocuspocus keeps it in memory.
- Retry: a timer every 5 seconds calls the Hocuspocus `retryFailedStores`. A store that succeeds lets the board unload.
- Stop: `destroy()` returns the boards it could not store. `main.ts` logs `boards not stored` at error level and exits 1 when any remain.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No new input.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/src/server.ts`, `src/sync-server/src/main.ts`.
- Data ownership: unchanged.
- Configuration: none. The retry interval is a server option with a default of 5 seconds.
- Dependency order: store tracking and retry, then the stop result.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: retry of failed stores, and the stop result.
- Out: a store queue that survives a crash.
- Deferred: nothing.

## Assumptions
- Hocuspocus keeps `failedStores` and `retryFailedStores` in 4.x - impact if wrong: a minor update breaks the retry, and the REQ-001 test catches it

## Risks
- A long outage keeps boards in memory. Likelihood low, impact medium. Mitigation: the 4 MiB cap bounds each board, and the retry stores them on recovery.
- The unload guard holds a board that never stores. Likelihood low, impact low. Mitigation: only a failed store adds a board, and a stop always unloads.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - store-retry | ravintio-orchestrator | A fake store that fails on demand |
| REQ-002 - stop-result | ravintio-orchestrator | The same fake store and a stop |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 03:21 AM UTC
