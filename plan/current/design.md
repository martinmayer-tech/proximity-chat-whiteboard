# Design - 0000027-note-deletion

## Feature
- Problem: people can't remove a note (backlog 0000011).
- Adoption mode: standard-iterative (signal: `src/` holds three components and twelve archived runs)
- Feature ID: 0000027-note-deletion
- Discovery: see `plan/current/discovery.md`
- Version: 0.13.0 (new behaviour in `canvas-web` and `board-model`, minor bump)

## Product Layer
- User stories: US-001 and US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0002 makes `board-model` the only writer of the note schema. ADR-0014 keeps input rules in pure functions.
- Integrations: none new.

## Architecture Layer
- Model: `deleteNote(doc, id)` removes the note from the notes map in one transaction. It returns `true` when it removed a note and `false` when none had that id (ADR-0019).
- Concurrency: a Yjs map delete wins over a concurrent edit inside the deleted note. Every replica converges on the note gone.
- Selection: `BoardView` keeps one selected note id. Selection stays local to the page and never syncs.
- Select: a press on a note selects it, and a drag still moves it. A press on empty board clears the selection.
- Keys: the board canvas takes focus on a press. Delete or Backspace deletes the selected note, and Escape clears the selection.
- Outline: a DOM element in the overlay frames the selected note, at the box `editorBox` gives. It holds a delete button with the label "Delete note".
- Editor: the outline hides while the editor is open, so Backspace in the textarea edits text.
- Remote delete: `refreshNotes` clears the selection when its note leaves the board.
- Performance target: a deletion reaches a second browser within 500 ms at p95.
- Security: no new input. `deleteNote` validates nothing beyond the id lookup. Data class: internal.
- Observability: none new.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. No new dependencies.
- Components: `board-model` (`notes.ts`, `index.ts`) and `canvas-web` (`board-view.ts`, `board-input.ts`, `styles.css`, and `App.tsx` for the test hook).
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: `deleteNote`, then the selection and delete in the view, then docs.
- Deployment: unchanged.
- API versioning: `board-model` gains one export. No HTTP API change.

## Component Paths
- src/board-model/
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: `deleteNote`, one selected note, the keys, and the delete button.
- Out: undo, a trash bin, and multiple selection.
- Deferred: nothing.

## Assumptions
- People expect Backspace to delete on macOS keyboards, which have no Delete key - impact if wrong: Backspace deletes by surprise, and no undo exists.

## Risks
- A stray Backspace deletes a note with no undo. Likelihood medium, impact medium. Mitigation: only a focused board canvas with a selected note reacts, and the outline shows the target.
- A deletion races an edit. Likelihood low, impact low. Mitigation: Yjs converges on the delete, and the open editor closes without a write.

## Dependencies
- Upstream: 0000001 notes, 0000023 board input functions.
- Downstream: row 17 exposes `deleteNote` to agents through the API.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - delete-note | ravintio-orchestrator (light run) | Pure Yjs function with Vitest tests |
| REQ-002 - note-selection | ravintio-orchestrator (light run) | Pure selection rules with Vitest tests |
| REQ-003 - delete-in-browser | ravintio-orchestrator (light run) | Board view behaviour under Playwright |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 02:01 AM UTC
