# Design - 0000051-cursor-over-overlays

## Feature
- Problem: the canvas fires a leave event when the pointer enters an overlay.
- Adoption mode: standard-iterative (signal: `src/` holds four components and forty-six archived runs)
- Feature ID: 0000051-cursor-over-overlays
- Discovery: see `plan/current/discovery.md`
- Version: 0.47.0 (`canvas-web` 0.28.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: Overlays sit in the board host above the canvas.
- Integrations: none.

## Architecture Layer
- View: the board view listens for cursor moves and leaves on the host element (ADR-0057).
- Drags keep their canvas listeners and pointer capture.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network rules.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/board-view.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the host listeners, then the canvas leave removal.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: host pointer listeners.
- Out: touch gestures.
- Deferred: nothing.

## Assumptions
- Overlays sit inside the board host - impact if wrong: the cursor would still vanish over them

## Risks
- The voice bar also reports a cursor point. Likelihood low, impact low. Mitigation: The point stays the true pointer place.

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
| REQ-001 - cursor-over-editor | ravintio-orchestrator | Two browsers on one board |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:43 AM UTC
