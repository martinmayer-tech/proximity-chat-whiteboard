# Design - 0000005-voice-chat-mesh

## Feature
- Problem: people on one board see each other's cursors but can't talk.
- Adoption mode: standard-iterative (signal: `src/` holds three components and four archived runs)
- Feature ID: 0000005-voice-chat-mesh
- Discovery: see `plan/current/discovery.md` (raw discovery findings. Do not embed them here. This document records confirmed decisions only)
- Version: 0.5.0 (new capability, minor bump)

## Product Layer
- User stories:
  - US-001: As a person, I want to see who is in voice and who has muted, so that I know who can hear me.
  - US-002: As a person, I want sync-server to pass voice signals only between voice peers on my board, so that strangers can't reach my browser.
  - US-003: As a person, I join voice, talk, mute, and leave, so that I can speak with the people on my board.
- Acceptance criteria confirmed: 6 (see `plan/current/feature-brief.md`)
- Constraints: the roadmap row puts signalling on the Hocuspocus connection. ADR-0008 requires a `board-model` schema change for a new presence field.
- Integrations: browser WebRTC and `getUserMedia`.

## Architecture Layer
- Latency target: two local peers receive each other's audio within 3 seconds of the second join.
- Relay target: `sync-server` relays a signal within 100 ms at the 95th percentile on localhost.
- Availability target: deferred. A local stack has no SLO.
- Topology: a full mesh. Each pair of voice peers on a board holds one peer connection. The peer with the lower awareness client id sends the offer.
- Signalling: Hocuspocus stateless messages. A client sends `{ t: "signal", to, data }`. `sync-server` delivers `{ t: "signal", from, data }` to the one connection bound to `to`. `data` holds an SDP description or an ICE candidate.
- Security: `sync-server` routes a signal only when both connections are on the same board and both have voice on in their presence. It stamps `from` with the sender's bound client id. It drops a message above 16 KB or of the wrong shape. It does not parse SDP text. It caps each connection at 30 awareness updates and 60 signals per second, and drops the rest. Data class: internal. Personal data: voice audio, peer to peer only, never on the server.
- Privacy: peer connections expose each peer's network addresses to the other peers. ADR-0009 accepts this for a local stack.
- ICE: no STUN or TURN server by default. `VITE_ICE_SERVERS` takes a JSON list at build time.
- Observability: `sync-server` logs `signal-dropped` and `rate-limited` at level `warn` with the board name and reason, once per connection and reason. No log line holds SDP, candidates, or names.
- Cost boundary: not constrained. No media server.

## Engineering Layer
- Stack: unchanged. Browser WebRTC only. No new dependencies.
- Components:
  - `board-model`: adds the `voice` presence field and the signal schema with `parseSignal`.
  - `sync-server`: routes signals in `onStateless` and enforces per-connection rate caps.
  - `canvas-web`: adds a voice bar with join, mute, and leave. It runs one `RTCPeerConnection` per voice peer and plays each remote stream in an audio element.
- Data ownership: `sync-server` owns voice presence and signals in transit, in memory. `canvas-web` owns its media streams and peer connections. Nothing stores voice data.
- Configuration: `VITE_ICE_SERVERS` in `canvas-web`, optional.
- Dependency order: `board-model` schema, then `sync-server` relay and caps, then `canvas-web` voice.
- Deployment: unchanged. The `canvas-web` image takes `VITE_ICE_SERVERS` as a build argument.
- API versioning: the signal message carries `t: "signal"`. Unknown `t` values get dropped.

## Component Paths
- src/board-model/
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- .github/workflows/
- product.yml
- package.json
- pnpm-lock.yaml
- docker-compose.yml

## Scope
- In: voice presence, signal routing with checks, rate caps from backlog 0000018, and join, mute, and leave in `canvas-web`.
- Out: positional audio, hearing range, a mesh size cap, video, speaking indicators, and TURN servers.
- Deferred: nothing.

## Assumptions
- Headless Chromium with a fake microphone completes a WebRTC call on localhost - impact if wrong: the voice e2e test checks only signalling.
- Host ICE candidates connect two browsers on one machine and on a GitHub runner - impact if wrong: CI needs a local STUN server.

## Risks
- A large board mesh loads each browser. Likelihood medium, impact medium. Mitigation: row 7 closes distant connections. Docs state the limit.
- Peers learn each other's network addresses. Likelihood high, impact low on a local stack. Mitigation: ADR-0009 records it. TURN relay stays out of scope.
- Two offers cross. Likelihood low, impact medium. Mitigation: the lower client id always offers.
- Autoplay blocks remote audio. Likelihood medium, impact medium. Mitigation: the join click counts as a user gesture before playback starts.

## Dependencies
- Upstream: 0000004-live-named-cursors provides stamped presence and client id binding.
- Downstream: 0000006-positional-audio routes each remote stream through Web Audio.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - voice-presence | ravintio-implement | Schema functions with unit tests |
| REQ-002 - signal-relay | ravintio-implement | Server routing with integration tests over providers |
| REQ-003 - voice-mesh | ravintio-implement | Browser WebRTC with a Playwright test and a fake microphone |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 03:31 AM UTC
