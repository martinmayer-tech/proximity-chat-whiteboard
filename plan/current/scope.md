---
title: "Scope - Voice chat"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.5.0"
---
# Scope - Voice chat

**Feature:** 0000005-voice-chat-mesh
**Version:** 0.5.0

## In Scope

- The `voice` presence field and the signal schema in `board-model`.
- Signal routing between voice peers on one board in `sync-server`.
- Rate caps on awareness updates and signals per connection (backlog 0000018).
- Join, mute, and leave in `canvas-web`, with a WebRTC mesh and remote audio playback.
- A message for a blocked microphone.

## Out of Scope

- Speaking indicators. The story map found them as a gap.
- Input device choice. The story map found it as a gap.
- Positional audio and hearing range. Roadmap rows 6 and 7 cover them.
- A mesh size cap, video, and TURN servers.

## Deferred

- Availability target. The local stack has no SLO until a deployed target exists.
