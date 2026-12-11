# Design - 0000007-proximity-range

## Feature
- Problem: every person in voice hears every voice on the board and holds a link to every voice peer, so distant groups disturb each other.
- Adoption mode: standard-iterative (signal: `src/` holds three components and six archived runs)
- Feature ID: 0000007-proximity-range
- Discovery: see `plan/current/discovery.md` (raw discovery findings. Do not embed them here. This document records confirmed decisions only)
- Version: 0.7.0 (new capability, minor bump)

## Product Layer
- User stories:
  - US-001: As a person, I want peers to know where I listen from, so that both ends agree on our distance.
  - US-002: As a person, I want fixed range distances, so that range behaves the same for everyone.
  - US-003: As a person, I want distant groups to be silent and unconnected, so that they don't disturb my group.
- Acceptance criteria confirmed: 4 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0009 sets the lower client id as the offerer. ADR-0010 sets the listener fallbacks. `sync-server` caps awareness updates at 30 per second per connection.
- Integrations: the browser Web Audio API and WebRTC.

## Architecture Layer
- Link open target: a link carries audio within 3 s of a peer moving inside 2000 units, on localhost.
- Link close target: a link closes within 1 s of a peer moving beyond 2400 units.
- Silence target: a peer between 2000 and 2400 units plays at least 40 dB below its level at 300 units.
- Availability target: deferred. A local stack has no SLO.
- Voice position: each person's position is the cursor when it exists. Otherwise it is `voice.position`, which a page writes as its last own cursor or its view centre. A page writes `voice.position` only while its cursor is null, and clears it when the cursor returns. Cursor moves send no extra awareness update.
- Schema: `board-model` `parseVoice` accepts an optional `position` with the same 1e9 bound as the cursor. A malformed position makes the voice state malformed. The change is additive, and older pages without a position stay valid.
- Range rules: a hearing radius of 2000 world units. The range gain is 1 up to 1500 units, falls linearly to 0 at 2000 units, and stays 0 beyond. A link opens when the distance is at most 2000 units. An open link closes when the distance passes 2400 units.
- Agreement: both ends measure between the same two published positions, so both reach the same decision. A peer with no position counts as out of range.
- Offers: the offerer opens a link only within 2000 units. An answerer ignores an offer from a peer beyond 2400 units or with no position.
- Audio graph: each voice runs source, then panner, then a range `GainNode`, then the master. The range gain moves with the same 50 ms `setTargetAtTime` ramp as the panner. Without `AudioContext`, the audio element volume takes the range gain.
- Listener: unchanged from ADR-0010. The listener position equals the own voice position.
- Test hook: `window.__voice.spatial()` adds each peer's distance and range gain.
- Security: no server code change. `sync-server` stamps presence through `parseVoice`, so it keeps a valid position and drops a bad one. Data class: internal.
- Observability: none new.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. No new dependencies.
- Components:
  - `board-model`: `Voice` gains an optional `position`. `parseVoice` bounds it.
  - `canvas-web`: a new `range.ts` with the pure range rules. `VoiceMesh` publishes the voice position, filters peers by range, adds the range gain, and checks range on each offer.
- Data ownership: presence stays with `sync-server`. `canvas-web` owns its link state and audio graph in memory.
- Configuration: none new. The radius values are constants in `range.ts`.
- Dependency order: the schema, then the range rules, then the mesh.
- Deployment: unchanged.
- API versioning: the awareness voice state gains one optional field. No message type changes.

## Component Paths
- src/board-model/
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the voice position, the range rules, the range gain node, and range-based links at both ends.
- Out: a link cap for a crowd in one place (backlog 0000021), volume controls, and a visible range ring.
- Deferred: nothing.

## Assumptions
- Awareness delivers each position to both ends within 500 ms - impact if wrong: an offer goes unanswered until the next move.
- Zoom at 0.5 lets one viewport place cursors 2500 units apart in a browser test - impact if wrong: the test pans the camera.

## Risks
- The ends disagree on range and one link half opens. Likelihood low, impact low. Mitigation: shared positions and the 400-unit gap.
- A link flaps at the edge as a cursor jitters. Likelihood medium, impact medium. Mitigation: open at 2000 and close at 2400 units.
- A pointer leave drops links. Likelihood medium, impact medium. Mitigation: `voice.position` keeps the last cursor.
- A crafted position reaches a gain or panner. Likelihood low, impact medium. Mitigation: the 1e9 bound in `parseVoice`.

## Dependencies
- Upstream: 0000006-positional-audio provides the panners and the listener position.
- Downstream: none on the roadmap.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - voice-position | ravintio-implement | Schema change with unit tests in `board-model` |
| REQ-002 - range-rules | ravintio-implement | Pure functions with unit tests |
| REQ-003 - range-mesh | ravintio-implement | Browser WebRTC and Web Audio with a Playwright test |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 04:51 AM UTC
