# Design - 0000085-voice-signalling-hardening

## Feature
- Problem: a hostile or confused peer can push stale answers, flood queued candidates, or force endless link rebuilds. Each costs CPU and memory on the page.
- Adoption mode: standard-iterative (signal: `src/` holds four components and sixty-seven archived runs)
- Feature ID: 0000085-voice-signalling-hardening
- Discovery: see `plan/current/discovery.md`
- Version: 0.68.0 (minor)

## Product Layer
- User stories: US-001: As a person in voice, I want my page to shrug off bad signals. Then one peer can't slow my board.
- Acceptance criteria confirmed: 3.
  - AC-001: the page drops an answer unless its link waits for one in `have-local-offer`.
  - AC-002: a link queues at most 64 candidates before its remote description, and drops the rest.
  - AC-003: a peer link rebuilds at most 3 times in 60 s. A later rebuild waits for the window.
- Constraints: ADR-0009, ADR-0032, ADR-0046, ADR-0085.
- Integrations: none new.

## Architecture Layer
- `onSignal` checks `connection.signalingState` before it applies an answer.
- `MAX_PENDING_CANDIDATES` is 64.
- `VoiceMesh` keeps recent rebuild times per peer. `syncPeers` skips a peer over budget and sets one timer to sync again.
- Latency, availability, and scalability targets: unchanged.
- Security: bounds peer-driven work. No new data.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged.
- Components: `canvas-web`.
- Data ownership: unchanged.
- Configuration: none.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml
- CHANGELOG.md

## Scope
- In: the three criteria above, with unit tests for each.
- Out: ICE restarts on `disconnected`.
- Deferred: nothing.

## Assumptions
- Browsers report `have-local-offer` while an offer waits - impact if wrong: real answers get dropped. The e2e voice suites would show it.
- 3 rebuilds in 60 s cover real network flaps - impact if wrong: a flapping link stays down up to 60 s.

## Risks
- A real answer arrives after a rebuild and gets dropped. Likelihood low, impact low. Mitigation: the fresh offer gets its own answer.
- A link waits for its rebuild budget. Likelihood low, impact medium. Mitigation: a timer syncs once the window passes.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - signal-bounds | ravintio-orchestrator | Inline: answer state and candidate cap |
| REQ-002 - rebuild-budget | ravintio-orchestrator | Inline: per-peer rebuild window |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 10:47 PM UTC
