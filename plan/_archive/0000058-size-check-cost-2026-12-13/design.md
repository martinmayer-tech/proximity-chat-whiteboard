# Design - 0000058-size-check-cost

## Feature
- Problem: past 3/4 of the cap, each update costs a full state measure, so one typist stalls the server.
- Adoption mode: standard-iterative (signal: `src/` holds four components and twenty-nine archived runs)
- Feature ID: 0000058-size-check-cost
- Discovery: see `plan/current/discovery.md`
- Version: 0.30.0 (`sync-server` 0.20.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0030 makes the weighted estimate an upper bound on state growth. ADR-0016 lets a full board shrink.
- Integrations: none.

## Architecture Layer
- Estimate: past 3/4 of the cap, the server measures only when the estimate plus the update's weight would pass the cap (ADR-0039).
- After each measure, the estimate restarts from the measured size. The weighted growth since then keeps it an upper bound (ADR-0030).
- Count hook: `createSizeCap` takes an optional `onMeasure` callback for tests.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. A hostile update still meets the same bound.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/src/limits.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the estimate rule, then the docs.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml

## Scope
- In: the measure rule past 3/4 of the cap.
- Out: a cheaper measure and update rate caps.
- Deferred: nothing.

## Assumptions
- The weight of 32 bytes per struct and delete range stays an upper bound (ADR-0030) - impact if wrong: a board could pass the cap. The weighted estimate tests guard the bound

## Risks
- A board within a few updates of the cap measures each update. Likelihood medium, impact low. Mitigation: such a board fills after a few more updates, and a refusal closes the writer's board.
- A hostile client reconnects to a full board to force measures. Likelihood low, impact medium. Mitigation: each reconnect also costs a full sync, so the measure adds little.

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
| REQ-001 - measure-rarely | ravintio-orchestrator | Unit runs of the size cap with a measure counter |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 03:36 AM UTC
