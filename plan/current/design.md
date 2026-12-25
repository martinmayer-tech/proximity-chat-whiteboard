# Design - 0000094-voice-listener-visibility

## Feature
- Problem: a peer can listen to voice with no cursor on the board, and the page lists nobody in voice. Person names keep characters that reorder or hide text.
- Adoption mode: standard-iterative (signal: `src/` holds four components and seventy-two archived runs)
- Feature ID: 0000094-voice-listener-visibility
- Discovery: see `plan/current/discovery.md`
- Version: 0.73.0 (minor)

## Product Layer
- User stories: US-001: As a person in voice, I want to see everyone who can hear the board voice. Then nobody listens unseen.
- Acceptance criteria confirmed: 3.
  - AC-001: the voice bar lists each other person in voice by name, whether or not this page is in voice.
  - AC-002: a person in voice with no cursor shows as off board, and a muted person shows as muted.
  - AC-003: presence names lose control, format, surrogate, and separator characters before the length cap.
- Constraints: ADR-0008 (presence), ADR-0011 (hearing radius), ADR-0031 (presence ownership), ADR-0052 (printable token names), ADR-0084 (peer bounds), ADR-0088.
- Integrations: none.

## Architecture Layer
- `voiceRoster` in `voice.ts` reads awareness states and returns name, mute, and board flags for each peer in voice.
- `VoiceRoster` renders the list. The voice bar subscribes to awareness changes for it.
- `cutName` in `board-model` removes the ADR-0052 character class, so the server stamp and the page read both clean names.
- Latency, availability, and scalability targets: unchanged.
- Security: makes every voice listener visible, and stops names that reorder or hide their letters.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged.
- Components: `canvas-web`, `board-model`.
- Data ownership: unchanged.
- Configuration: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- src/board-model/
- docs/
- plan/
- product.yml

## Scope
- In: the criteria above.
- Out: Refusing voice with no cursor, because a pointer that leaves the board is normal. Audio checks in a browser.
- Deferred: nothing.

## Assumptions
- People read a short list in the voice bar - impact if wrong: a large board needs a collapsed list later.
- The server and page share `cutName` - impact if wrong: a stamped name and a read name differ.

## Risks
- A board with many people in voice makes a long list. Likelihood medium, impact low. Mitigation: The list wraps, and the board has a link cap of 8 near voices.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Build target note: no Docker daemon here (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - voice-roster | ravintio-orchestrator | Inline: a pure roster function and a component |
| REQ-002 - printable-names | ravintio-orchestrator | Inline: a board-model change |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 25 Dec 2026 @ 10:58 AM UTC
