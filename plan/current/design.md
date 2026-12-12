# Design - 0000055-size-cap-estimate

## Feature
- Problem: scattered deletes grow a board past its cap, and a full board's first sync can't pass the 1 MiB message limit.
- Adoption mode: standard-iterative (signal: `src/` holds four components and twenty-one archived runs)
- Feature ID: 0000055-size-cap-estimate
- Discovery: see `plan/current/discovery.md`
- Version: 0.22.0 (`sync-server` 0.16.0)

## Product Layer
- User stories: US-001 and US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 4 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0016 fixes the cap check in `beforeSync` and the close code 4413.
- Integrations: none.

## Architecture Layer
- Estimate: each update adds its byte length plus 32 bytes for each struct and each delete range to the running estimate (ADR-0030). Past 3/4 of the cap, the check measures the real size, as before.
- Message limit: `maxPayload` becomes the board cap plus 64 KiB, so one sync step 2 can carry a full board.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. The larger message limit stays bounded by the cap.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `sync-server` `limits.ts`, `server.ts`, and docs.
- Data ownership: unchanged.
- Configuration: none new. `maxBoardBytes` also sets the message limit.
- Dependency order: the estimate, then the message limit.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: the weighted estimate and the message limit.
- Out: client-side splitting of sync step 2, and boards already past the cap.
- Deferred: nothing.

## Assumptions
- One struct or one delete range adds at most 32 bytes of state beyond the update - impact if wrong: a board can pass its cap. The probe measured 13.

## Risks
- The weighted estimate reaches the measuring threshold sooner, so large boards measure more often. Likelihood medium, impact low. Mitigation: the measure costs one state encode, and only past 3/4 of the cap.
- A 4 MiB message holds memory while it parses. Likelihood low, impact low. Mitigation: the cap bounds it, and each connection handles one message at a time.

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
| REQ-001 - weighted-estimate | ravintio-orchestrator | Yjs updates against the size cap and a real server |
| REQ-002 - full-board-message | ravintio-orchestrator | A large first sync on a real server |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 09:54 AM UTC
