# Design - 0000050-pixel-ratio-and-text-zoom

## Feature
- Problem: the board keeps its first pixel ratio and text blurs at high zoom.
- Adoption mode: standard-iterative (signal: `src/` holds four components and forty-nine archived runs)
- Feature ID: 0000050-pixel-ratio-and-text-zoom
- Discovery: see `plan/current/discovery.md`
- Version: 0.50.0 (`canvas-web` 0.31.0)

## Product Layer
- User stories: US-001 to US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: PixiJS sets the renderer resolution at start. Text rasterises at its own resolution.
- Integrations: none.

## Architecture Layer
- View: a pixel ratio watcher resizes the renderer on each change (ADR-0060).
- View: note text resolution follows the zoom in power of two steps.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network rules.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/pixel-ratio.ts`, `src/canvas-web/src/board-input.ts`, `src/canvas-web/src/board-view.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the watcher, then the text resolution.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the ratio watcher and text resolution.
- Out: grid dots.
- Deferred: nothing.

## Assumptions
- Browsers fire a media query change on a ratio change - impact if wrong: the board would keep the old ratio

## Risks
- Large text textures cost memory at high zoom. Likelihood low, impact low. Mitigation: A cap of 8 bounds each texture.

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
| REQ-001 - pixel-ratio-watch | ravintio-orchestrator | Unit test with a stand-in window |
| REQ-002 - text-zoom-resolution | ravintio-orchestrator | Unit test on the rule |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 05:07 AM UTC
