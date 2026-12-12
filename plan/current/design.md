# Design - 0000023-board-view-unit-tests

## Feature
- Problem: `BoardView` holds its logic in private methods that need PixiJS and a DOM, so no unit test reaches them. Each document update redraws every note.
- Adoption mode: standard-iterative (signal: `src/` holds three components and eight archived runs)
- Feature ID: 0000023-board-view-unit-tests
- Discovery: see `plan/current/discovery.md`
- Version: 0.9.0 (redraw change and new module in `canvas-web`, minor bump)

## Product Layer
- User stories: US-001 and US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 4 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0002 fixes PixiJS on WebGL. Notes change only through `board-model`.
- Integrations: none new.

## Architecture Layer
- Module: `src/canvas-web/src/board-input.ts` exports pure functions over `Note`, `Camera`, and `Point`. It imports no PixiJS and no DOM type.
- `noteAt(notes, world)`: the topmost note that holds the point, edges included, or `undefined`.
- `startDrag(notes, camera, screen, pointerId)`: a note drag with the grab offset, or a pan drag.
- `dragMove(drag, camera, screen)`: for a pan, the new camera and drag. For a note, the note id and its new world point.
- `wheelSteps(deltaY, deltaMode)`: the zoom steps, clamped to 3 either way. Line mode scales by 33.
- `gridLayout(camera, width, height)`: spacing, first dot, step, and radius.
- `editorBox(camera, note)`: the editor's left, top, width, height, font size, and padding in pixels.
- `diffNotes(previous, next)`: the ids added, changed, and removed. A note counts as changed when any field differs.
- Redraw: `BoardView` keeps one container per note id. It destroys removed ones, redraws changed and added ones, and restores z-order from `listNotes` order.
- Redraw target: a text edit to one note on a board of 200 notes redraws 1 note.
- Security: no input surface changes. Data class: internal.
- Observability: none new.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. No new dependencies.
- Components: `canvas-web` only.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: pure functions, then `BoardView` wiring, then docs.
- Deployment: unchanged.
- API versioning: none.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: `board-input.ts`, its unit tests, and the incremental redraw in `BoardView`.
- Out: PixiJS render tests and note deletion.
- Deferred: nothing.

## Assumptions
- `listNotes` returns notes in a stable order, and that order is the draw order - impact if wrong: z-order changes on redraw.

## Risks
- The refactor changes drag or zoom behaviour. Likelihood low, impact medium. Mitigation: the end-to-end suite runs unchanged.
- The incremental redraw leaves a stale note. Likelihood low, impact medium. Mitigation: `diffNotes` tests and the live notes end-to-end tests.

## Dependencies
- Upstream: 0000022 lint.
- Downstream: rows 13 and 14 change the board view.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - pointer-input | ravintio-orchestrator (light run) | Pure functions with Vitest tests |
| REQ-002 - view-layout | ravintio-orchestrator (light run) | Pure functions with Vitest tests |
| REQ-003 - note-diff | ravintio-orchestrator (light run) | Pure function with tests and a redraw count check |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 12:42 AM UTC
