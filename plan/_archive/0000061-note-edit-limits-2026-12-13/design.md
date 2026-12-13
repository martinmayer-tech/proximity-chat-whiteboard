# Design - 0000061-note-edit-limits

## Feature
- Problem: the note text rules lose edits, duplicate text, keep embeds, or stall the page on long notes.
- Adoption mode: standard-iterative (signal: `src/` holds four components and thirty-three archived runs)
- Feature ID: 0000061-note-edit-limits
- Discovery: see `plan/current/discovery.md`
- Version: 0.34.0 (`board-model` 0.11.0)

## Product Layer
- User stories: US-001 to US-005 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 5 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0026 maps a commit onto the current text. ADR-0033 drops embeds on a write.
- Integrations: none.

## Architecture Layer
- Length rule: `commit` and `setNoteText` accept text up to 2,000 characters, or up to the note's current length if longer (ADR-0043).
- Edit start: `beginTextEdit` records the text items in one walk, and builds two anchors at commit.
- Commit: a `TextEdit` writes once. A later call returns false.
- Embed repair: `setNoteText` replaces the whole text when it holds an embed, even if the visible text matches.
- Line ends: `commit` compares against the text with CR and CRLF as LF, and maps the range back.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. The changes keep the 2,000 character cap for new text. None widens what a client can write.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/board-model/src/notes.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the length rule, the edit start, the single commit, the embed repair, then the line ends.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/board-model/
- docs/
- plan/
- product.yml

## Scope
- In: the length rule, the edit start, the single commit, the embed repair, and the line ends.
- Out: a page message and rich text.
- Deferred: nothing.

## Assumptions
- The textarea keeps a value past its `maxLength` until the person deletes - impact if wrong: a merged note would still refuse. The browser keeps the value and blocks only new input

## Risks
- The single walk reads Yjs item fields that the typings mark public but the docs don't cover. Likelihood low, impact medium. Mitigation: the surrogate and merge tests cover the anchors.
- A second commit that callers expect to work now does nothing. Likelihood low, impact low. Mitigation: no caller commits twice. `canvas-web` closes the editor on commit.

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
| REQ-001 - overlong-note | ravintio-orchestrator | Two Yjs documents merge past the limit |
| REQ-002 - single-walk | ravintio-orchestrator | A timed Yjs build with many items |
| REQ-003 - single-commit | ravintio-orchestrator | A Yjs unit test |
| REQ-004 - embed-same-text | ravintio-orchestrator | A Yjs unit test |
| REQ-005 - line-ends | ravintio-orchestrator | A Yjs unit test |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 12:29 PM UTC
