# Design - 0000063-zoomed-out-controls

## Feature
- Problem: the delete button covers a small note, so a press meant to drag deletes it.
- Adoption mode: standard-iterative (signal: `src/` holds four components and thirty-five archived runs)
- Feature ID: 0000063-zoomed-out-controls
- Discovery: see `plan/current/discovery.md`
- Version: 0.36.0 (`canvas-web` 0.21.0)

## Product Layer
- User stories: US-001 to US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 2 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0019 puts a delete button on the selected note. ADR-0036 keeps the delete keys.
- Integrations: none.

## Architecture Layer
- Rule: `deleteButtonOutside(box)` in `board-input.ts` is true when the note box is under 48 pixels on a side (ADR-0045).
- View: `positionSelection` sets the `compact` class on the outline from the rule.
- Style: a compact outline puts the button outside the top-right corner, with a 4 pixel gap.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/board-input.ts`, `src/canvas-web/src/board-view.ts`, `src/canvas-web/src/styles.css`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the rule, then the browser check.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the button rule and its style.
- Out: undo and a confirm step.
- Deferred: nothing.

## Assumptions
- People aim at a note's centre to drag it - impact if wrong: a press at the note's corner could still reach the button. The button now sits outside the note

## Risks
- The outside button sits off screen for a note at the view edge. Likelihood low, impact low. Mitigation: a person can pan, or press Delete.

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
| REQ-001 - delete-button-rule | ravintio-orchestrator | A pure rule with unit tests |
| REQ-002 - zoomed-out-drag | ravintio-orchestrator | A browser run with Playwright |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 12:54 PM UTC
