# Design - 0000056-timing-checks

## Feature
- Problem: three canvas-web timing tests time one cold loop, so runner noise fails CI.
- Adoption mode: standard-iterative (signal: `src/` holds four components and thirty archived runs)
- Feature ID: 0000056-timing-checks
- Discovery: see `plan/current/discovery.md`
- Version: 0.31.0 (`canvas-web` 0.19.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: The tests keep the limits that ADR-0010, ADR-0011, and ADR-0015 set.
- Integrations: none.

## Architecture Layer
- Helper: `src/canvas-web/src/timing.ts` exports `bestAverage(run, calls, rounds, now)`. It runs one warm-up round, then returns the lowest average over the timed rounds (ADR-0040).
- The spatial mapping, range rules, and link cap rule tests call the helper with 5 rounds.
- `now` defaults to `performance.now`, so a test can pass a fake clock.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Test code only.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/timing.ts`, `the three timing tests`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the helper, then the three tests.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: a best-of-rounds helper and its use in three tests.
- Out: new limits.
- Deferred: nothing.

## Assumptions
- A runner pause lasts less than one timed round in five - impact if wrong: a test can still fail on a very noisy runner

## Risks
- The best round hides a slow path that runs only sometimes. Likelihood low, impact low. Mitigation: the functions under test have no branches that depend on time.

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
| REQ-001 - best-of-rounds | ravintio-orchestrator | A pure helper with a fake clock |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 03:46 AM UTC
