# Security Report - Voice chat mesh

**Feature:** 0000005-voice-chat-mesh
**Version:** 0.5.0

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** board-model, sync-server, canvas-web, the Dockerfile and Compose build args
**Review Scope:** the diff against `origin/main`

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-501 | medium | availability | canvas-web | Each voice peer on a board makes every other browser in voice open one peer connection. A person with many tabs or clients in voice can overload other browsers (`src/canvas-web/src/voice.ts:181`) | Roadmap row 0000007 caps the mesh by range. Add a hard peer limit before a non-local deployment | open |
| S-502 | low | availability | sync-server | The caps of 30 awareness updates and 60 signals per second apply per connection. A client can open more connections to send more (`src/sync-server/src/limits.ts:17`) | With sign-in on, each connection needs a valid token. Add a per-user cap before a non-local deployment | open |
| S-503 | low | auth | sync-server | A client could forge the `from` of a signal or send to a browser out of voice | `src/sync-server/src/signals.ts:43` stamps `from` from the connection's bound client id. Line 46 drops a signal unless both ends are in voice. Verified with a spoofed `from` | mitigated |
| S-504 | low | injection | board-model, sync-server | A client sends any stateless payload | `parseSignal` in `src/board-model/src/signal.ts:79` caps a signal at 16384 UTF-8 bytes and checks its shape. The relay forwards only the parsed `data` | mitigated |
| S-505 | low | injection | canvas-web | A peer sends a crafted session description or candidate | The browser's WebRTC stack parses it. `voice.ts:224` accepts signals only while in voice, and the relay delivers them only from voice peers. No signal text reaches the page DOM | mitigated |
| S-506 | low | data-exposure | canvas-web | Peers in voice learn each other's network addresses through ICE candidates | ADR-0009 accepts it for a local stack. A TURN relay with relay-only policy would hide them, and it stays out of scope | accepted |
| S-507 | low | credentials | canvas-web | A TURN credential in `VITE_ICE_SERVERS` would ship in the page bundle to every visitor (`src/canvas-web/Dockerfile:14`) | The default is empty. Use short-lived TURN credentials from a server when TURN arrives | open |
| S-508 | informational | privacy | canvas-web | The page asks for the microphone | `getUserMedia` runs only after a click on **Join voice** (`voice.ts:96`). Leave stops every track | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
| Whole workspace (`pnpm audit --prod`) | lock file at this commit | none | none | none |

## Risk Register Cross-Reference

| Risk | Status in code |
|------|----------------|
| R-001 signals to a browser out of voice | Mitigated, S-503. Verification saw a `not-in-voice` drop |
| R-002 message flood | Mitigated per connection. The per-user gap stays open, S-502. S-401 from 0000004 is now closed |
| R-003 peers learn addresses | Accepted, S-506 |
| R-004 crossed offers | Mitigated. `isOfferer` lets only the lower client id offer, and `voice.ts:234` ignores an offer from it |
| R-005 audio playback blocked | Mitigated. Audio starts after the join click. Verification heard audio in all six directions |
| R-006 large mesh | Open, S-501. Roadmap row 0000007 covers it |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Signal spoofing | A forged `from` or target | sync-server | medium | medium | Server stamping and voice checks | none |
| Browser overload | Many voice peers on one board | canvas-web | medium | medium | none | Peer limit, row 0000007 |
| Message flood | Many connections from one client | sync-server | low | medium | Per-connection caps, sign-in | Per-user cap |

## Recommendations

1. Add a peer limit or the range cap of row 0000007 before a non-local deployment.
2. Add a per-user message cap before a non-local deployment.
3. Serve TURN credentials from a server, never from a build arg.

No critical or high finding is open.
