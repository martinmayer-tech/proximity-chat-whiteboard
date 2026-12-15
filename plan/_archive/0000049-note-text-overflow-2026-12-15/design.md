# Design - 0000049-note-text-overflow

## Feature
- Problem: long note text draws outside its note.
- Adoption mode: standard-iterative (signal: `src/` holds four components and forty-eight archived runs)
- Feature ID: 0000049-note-text-overflow
- Discovery: see `plan/current/discovery.md`
- Version: 0.49.0 (`canvas-web` 0.30.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: PixiJS draws each note as a container with a body and a text.
- Integrations: none.

## Architecture Layer
- View: the board view masks each note's text with the note shape (ADR-0059).
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network rules.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/board-view.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the mask, then the browser check.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the text mask.
- Out: note resizing.
- Deferred: nothing.

## Assumptions
- A PixiJS mask clips text in both renderers - impact if wrong: text would still spill

## Risks
- A person can't see the hidden text on the board. Likelihood low, impact low. Mitigation: The editor shows the full text.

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
| REQ-001 - text-inside-note | ravintio-orchestrator | Pixel check in Chromium |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:59 AM UTC
