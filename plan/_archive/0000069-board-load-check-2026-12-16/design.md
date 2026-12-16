# Design - 0000069-board-load-check

## Feature
- Problem: no test shows a busy board.
- Adoption mode: standard-iterative (signal: `src/` holds four components and fifty-four archived runs)
- Feature ID: 0000069-board-load-check
- Discovery: see `plan/current/discovery.md`
- Version: 0.55.0 (`sync-server` 0.28.0, `canvas-web` 0.36.0)

## Product Layer
- User stories: US-001 to US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: The test runs in CI on one runner, so it uses about 20 clients.
- Integrations: none.

## Architecture Layer
- Sync: a load test runs 20 providers against one memory server (ADR-0067).
- Voice: a unit test runs `meshLinks` for 20 people in range.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network rules.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/test/test-req-001-board-load.test.ts`, `src/canvas-web/src/test-req-002-voice-cap-load.test.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the sync load test, then the voice cap check.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: a 20-client sync test and a voice cap check.
- Out: soak tests.
- Deferred: nothing.

## Assumptions
- One CI runner can hold 20 provider sockets - impact if wrong: the test would need fewer clients

## Risks
- The load test runs slowly or flakes in CI. Likelihood medium, impact low. Mitigation: A 5-second bound with a fixed note count keeps it short.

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
| REQ-001 - board-load | ravintio-orchestrator | Load test against a real server |
| REQ-002 - voice-cap-load | ravintio-orchestrator | Pure function check |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 16 Dec 2026 @ 10:39 PM UTC
