# Design - 0000043-note-text-schema

## Feature
- Problem: embeds shift edits, markup types show as text, and lone surrogates read differently on each replica.
- Adoption mode: standard-iterative (signal: `src/` holds four components and twenty-four archived runs)
- Feature ID: 0000043-note-text-schema
- Discovery: see `plan/current/discovery.md`
- Version: 0.25.0 (`board-model` 0.10.0)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0026 merges each edit as its changed range only.
- Integrations: none.

## Architecture Layer
- Text type: a note's text must be exactly a `Y.Text`. A subclass such as `Y.XmlText` makes the note malformed, so readers skip it and writers throw (ADR-0033).
- Embeds: readers show only the string parts. A text with any embed isn't plain, so `setNoteText` and a commit replace the whole text. The embed then goes (ADR-0033).
- Surrogates: each writer turns a lone surrogate into U+FFFD before it stores text. Every replica then holds the same characters.
- The roadmap row said writers refuse such text. A writer can't refuse what another client stored, so writers repair it instead. The row now says so.
- Latency, availability, and scalability targets: unchanged. The plain check walks the text delta once per edit.
- Security: data class internal. Another client can no longer corrupt a person's later edits.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `board-model` `notes.ts`. Its docs.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: the surrogate rule, then the text type, then the embed repair.
- Deployment: unchanged.
- API versioning: no signature change. A `Y.XmlText` note now reads as malformed.

## Component Paths
- src/board-model/
- docs/
- plan/
- product.yml

## Scope
- In: the exact text type, the embed repair, and the surrogate rule.
- Out: text overflow (backlog 0000049) and checks on raw updates.
- Deferred: nothing.

## Assumptions
- Format marks don't count as Yjs indexes - impact if wrong: bold text would shift edits too. REQ-001 adds a format mark beside the embed.

## Risks
- A whole-text replace drops a concurrent edit on the same note. Likelihood low, impact low. Mitigation: only a note with an embed takes this path, and the next edit is plain again.
- A board with `Y.XmlText` notes loses them from view. Likelihood low, impact low. Mitigation: no client writes them, and the probe made them by hand.

## Dependencies
- Upstream: none.
- Downstream: `sync-server` and `canvas-web` catch `BoardModelError` today.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - embed-repair | ravintio-orchestrator | Yjs replicas in unit tests |
| REQ-002 - exact-text-type | ravintio-orchestrator | Yjs replicas in unit tests |
| REQ-003 - well-formed-text | ravintio-orchestrator | Two synced replicas |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 10:42 AM UTC
