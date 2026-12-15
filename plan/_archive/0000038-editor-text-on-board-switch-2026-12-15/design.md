# Design - 0000038-editor-text-on-board-switch

## Feature
- Problem: a board switch throws away the open editor's text.
- Adoption mode: standard-iterative (signal: `src/` holds four components and forty-four archived runs)
- Feature ID: 0000038-editor-text-on-board-switch
- Discovery: see `plan/current/discovery.md`
- Version: 0.45.0 (`canvas-web` 0.26.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0026 commits editor text through `beginTextEdit`. ADR-0036 commits on Enter and blur.
- Integrations: none.

## Architecture Layer
- Sync: `Sync` gains `beforeDestroy(flush)`, and `destroy` runs each flush before it destroys the document (ADR-0055).
- View: the board view registers a flush that commits the open editor.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network rules.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/src/sync.ts`, `src/canvas-web/src/board-view.ts`, `src/canvas-web/src/App.tsx`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the flush hook, then the board view.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the flush before destroy.
- Out: undo.
- Deferred: nothing.

## Assumptions
- The provider sends a local update before it closes - impact if wrong: the text would reach the offline copy and sync on the next visit

## Risks
- A flush throws and stops the destroy. Likelihood low, impact low. Mitigation: `destroy` catches each flush error.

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
| REQ-001 - switch-keeps-text | ravintio-orchestrator | Two browsers on one board |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:24 AM UTC
