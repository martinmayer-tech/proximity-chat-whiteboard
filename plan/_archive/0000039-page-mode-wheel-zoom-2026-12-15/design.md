# Design - 0000039-page-mode-wheel-zoom

## Feature
- Problem: page-mode wheel deltas zoom by about one hundredth of a step.
- Adoption mode: standard-iterative (signal: `src/` holds four components and forty-seven archived runs)
- Feature ID: 0000039-page-mode-wheel-zoom
- Discovery: see `plan/current/discovery.md`
- Version: 0.48.0 (`canvas-web` 0.29.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: `wheelSteps` already scales line-mode deltas by 33 pixels and clamps to 3 steps.
- Integrations: none.

## Architecture Layer
- Input: `wheelSteps` takes the view height and scales page-mode deltas by it (ADR-0058).
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network rules.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/board-input.ts`, `src/canvas-web/src/board-view.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the step rule, then the board view call.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: page-mode scaling.
- Out: pinch gestures.
- Deferred: nothing.

## Assumptions
- Page-mode wheels report about one per page - impact if wrong: the step would overshoot

## Risks
- A page delta always hits the 3 step cap. Likelihood low, impact low. Mitigation: The cap keeps each event bounded.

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
| REQ-001 - page-wheel-zoom | ravintio-orchestrator | Unit test on the step rule |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:51 AM UTC
