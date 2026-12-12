# Design - 0000034-note-text-integrity

## Feature
- Problem: emoji edits corrupt note text, and the note editor erases concurrent edits.
- Adoption mode: standard-iterative (signal: `src/` holds four components and eighteen archived runs)
- Feature ID: 0000034-note-text-integrity
- Discovery: see `plan/current/discovery.md`
- Version: 0.19.0 (`board-model` 0.9.0 with a new function, `canvas-web` 0.15.1)

## Product Layer
- User stories: US-001 and US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0019 keeps one local selection and editor.
- Integrations: none.

## Architecture Layer
- Diff rule: `setNoteText` widens its changed range so that it never starts or ends inside a surrogate pair.
- Cut rule: `listNotes` cuts long text before a lone high surrogate at the cut.
- Text edit: `beginTextEdit(doc, id)` records the text and a Yjs relative position for each index when the editor opens (ADR-0026).
- Commit: `commit(text)` diffs the start text against the new text. It maps the changed range through the relative positions and replaces only that range. An unchanged text writes nothing.
- Conflict rule: a concurrent edit inside the person's changed range gives way to the person's text. Edits outside it survive.
- Latency, availability, and scalability targets: unchanged.
- Security: no change. Data class: internal.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `board-model` `notes.ts` and `index.ts`, and `canvas-web` `board-view.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the diff and cut rules, then the text edit, then the editor.
- Deployment: unchanged.
- API versioning: `board-model` adds an export. No existing signature changes.

## Component Paths
- src/board-model/
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: surrogate-safe diffs and cuts, the text edit, and the editor commit.
- Out: live updates inside an open editor, and editor text on a board switch.
- Deferred: nothing.

## Assumptions
- A Yjs relative position follows its character through remote inserts and deletes - impact if wrong: a commit lands in the wrong place. REQ-002 tests edits on both sides.

## Risks
- A text of 2000 characters needs 2001 relative positions per open editor. Likelihood high, impact low. Mitigation: one editor at a time, and they go when it closes.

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
| REQ-001 - surrogate-safe-text | ravintio-orchestrator | Pure Yjs rules with Vitest |
| REQ-002 - merged-text-edit | ravintio-orchestrator | Two Yjs replicas with Vitest |
| REQ-003 - editor-keeps-edits | ravintio-orchestrator | Two browsers with Playwright |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 09:02 AM UTC
