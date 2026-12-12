# Design - 0000025-board-size-cap

## Feature
- Problem: no cap bounds a board's total size, so one client can fill PostgreSQL (S-103).
- Adoption mode: standard-iterative (signal: `src/` holds three components and ten archived runs)
- Feature ID: 0000025-board-size-cap
- Discovery: see `plan/current/discovery.md`
- Version: 0.11.0 (new refusal in `sync-server`, minor bump)

## Product Layer
- User stories: US-001 and US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0005 sets the store debounce. ADR-0009 sets warn once per connection.
- Integrations: none new.

## Architecture Layer
- Cap: `MAX_BOARD_BYTES = 4 MiB` of encoded Yjs state. `SyncServerOptions.maxBoardBytes` overrides it for tests.
- Check: `createSizeCap(maxBytes)` in `limits.ts` returns `allows(document, update)`.
- Estimate: a `WeakMap` holds a size estimate per document. Each allowed update adds its byte length.
- Measure: while the estimate plus the update stays within 3/4 of the cap, the check allows at once. Past that, it applies the update to a copy and measures the encoded state.
- Rule: allow when the measured size is within the cap, or when it does not grow the current state. The estimate then resets to the measured size.
- Hook: `beforeSync` runs the check for sync step 2 and update messages. A refusal throws `{ code: 4413, reason: "board-too-large" }`, so Hocuspocus closes that document connection. The client sees reason `board-too-large` with code 1000, because the close message carries only the reason.
- Log: one `refused` warning per connection with `reason: board-too-large`, through `createWarnOnce`.
- Performance target: under 1 ms per update below 3 MiB.
- Security: closes S-103. Data class: internal.
- Observability: the refusal log line.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. No new dependencies.
- Components: `sync-server` only: `limits.ts` and `server.ts`.
- Data ownership: unchanged.
- Configuration: none new for operators. The cap is a constant.
- Dependency order: the check, then the hook, then docs.
- Deployment: unchanged.
- API versioning: none. The close reason is new.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: the cap, the check, the hook, and the log line.
- Out: the client banner and a per-person quota.
- Deferred: nothing.

## Assumptions
- A refused client retries with backoff, so a refusal costs one measure per retry - impact if wrong: more CPU on a full board.

## Risks
- A full board refuses a delete. Likelihood low, impact medium. Mitigation: the rule allows an update that does not grow the state.
- The measure costs CPU on a large board. Likelihood medium, impact low. Mitigation: the measure runs only past 3/4 of the cap.

## Dependencies
- Upstream: 0000002 storage.
- Downstream: row 14 shows a banner for the refusal.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - size-check | ravintio-orchestrator (light run) | Pure check with Vitest tests on Yjs documents |
| REQ-002 - size-refusal | ravintio-orchestrator (light run) | Server hook with an integration test |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 01:21 AM UTC
