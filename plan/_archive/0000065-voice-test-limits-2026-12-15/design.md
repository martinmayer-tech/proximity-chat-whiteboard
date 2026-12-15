# Design - 0000065-voice-test-limits

## Feature
- Problem: two voice end-to-end tests fail on a busy runner although the code meets their limits.
- Adoption mode: standard-iterative (signal: `src/` holds four components and thirty-seven archived runs)
- Feature ID: 0000065-voice-test-limits
- Discovery: see `plan/current/discovery.md`
- Version: 0.38.0 (`canvas-web` 0.23.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0040 sets best-of rounds for timing tests. ADR-0011 sets the hearing range.
- Integrations: none.

## Architecture Layer
- Helper: `src/canvas-web/src/timing.ts` exports `firstWithin(read, measure, limit, tries)`. It returns the first read within the limit, else the closest of all tries (ADR-0048).
- The zoom level check reads the zoomed level up to three times against 1 dB.
- The range link check moves the peer out and back in up to three times against 3000 ms.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network rules. Test code only.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/timing.ts`, `src/canvas-web/e2e/test-req-002-positional-voices.spec.ts`, `src/canvas-web/e2e/test-req-003-range-mesh.spec.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the helper, then the two tests.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the retry helper and the two voice tests.
- Out: voice code and limits.
- Deferred: nothing.

## Assumptions
- A runner pause lasts less than one read - impact if wrong: three reads could all miss. The test would then fail as before

## Risks
- A retry hides a real but rare slow link. Likelihood low, impact low. Mitigation: each try must meet the same limit, and the closest miss shows in the failure.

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
| REQ-001 - first-within | ravintio-orchestrator | A pure helper with fake reads |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:20 AM UTC
