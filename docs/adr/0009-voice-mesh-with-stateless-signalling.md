---
title: "ADR 0009: Voice over a WebRTC mesh with signals relayed by sync-server"
summary: "Voice peers hold one peer connection per pair. sync-server routes each signal to one voice peer and caps message rates."
status: "superseded"
component: "sync-server"
version: "0.5.0"
---
# ADR-0009 - Voice over a WebRTC mesh with signals relayed by sync-server

**Feature:** 0000005-voice-chat-mesh
**Decided by:** agent
**Date:** 2026-12-11T03:32:24Z
**Superseded by:** ADR-0103

## Context

People on a board need to talk. The north star names WebRTC with a signalling path and no media server. The roadmap row puts signalling on the Hocuspocus connection. ADR-0008 binds one awareness client id per connection.

## Decision

- Voice uses a full WebRTC mesh. Each pair of voice peers on a board holds one peer connection. Audio flows peer to peer.
- The peer with the lower awareness client id sends the offer, so two offers never cross.
- Signals travel as Hocuspocus stateless messages. `board-model` owns the schema `{ t: "signal", to, data }`.
- `sync-server` routes a signal to the one connection whose bound client id equals `to`, on the same board. Both peers need a non-null `voice` presence. `sync-server` stamps `from` with the sender's id.
- `sync-server` drops a signal above 16384 bytes or of the wrong shape. It does not parse SDP.
- `sync-server` caps each connection at 30 awareness updates and 60 signals per second.
- No STUN or TURN server by default. `VITE_ICE_SERVERS` adds them at build time.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A media server (SFU) | Scales to large groups, hides peer addresses | A new service outside the north-star stack | The stack fixes no media server. Roadmap row 7 limits each mesh by range |
| Broadcast signals to the whole board | No routing code | Every client sees every SDP and candidate | Leaks network details to non-peers |
| Signals in the Yjs document | One data path | Stores short-lived data on disk | Signals are not board content |
| Perfect negotiation on both sides | Handles any glare | More state per peer | A fixed offer rule is enough with server-stamped ids |

## Affected Components

| Component | Impact |
|-----------|--------|
| board-model | Defines the voice field and the signal schema |
| sync-server | Routes signals and caps message rates |
| canvas-web | Runs the mesh and plays remote audio |

## Consequences

**Positive:**
- Voice needs no new service.
- Only voice peers on one board see each other's signals.

**Negative:**
- Each peer learns the other peers' network addresses.
- Browser load grows with the number of voice peers on a board until row 7 limits it.

**Risks:**
- Networks that block direct peer traffic need a TURN server, which this row leaves out.
