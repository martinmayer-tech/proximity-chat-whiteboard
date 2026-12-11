---
title: "Requirement: REQ-003 - Voice mesh"
summary: "canvas-web joins voice, runs one peer connection per voice peer, and plays remote audio."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-003 - Voice mesh

**Feature:** 0000005-voice-chat-mesh
**Source:** US-003
**Priority:** must-have

## User Story

As a person, I join voice, talk, mute, and leave, so that I can speak with the people on my board.

## Functional Requirements
- A voice bar shows **Join voice** (`voice-join`). A click asks for the microphone with echo cancellation and noise suppression.
- In voice, the bar shows **Mute** or **Unmute** (`voice-mute`) and **Leave voice** (`voice-leave`). Presence carries `voice: { muted }`.
- For each other voice peer, the page keeps one `RTCPeerConnection`. The peer with the lower client id sends the offer.
- Each remote audio track plays in an audio element that the page creates after the join click.
- Mute disables the local track and sets `muted: true`. Remote cursors of muted peers show a muted mark.
- Leave stops the microphone, closes every peer connection, and sets `voice: null`. A peer that leaves voice or disconnects loses its connection on the other side.
- A blocked microphone shows **Microphone blocked** (`voice-error`) and keeps `voice: null`.
- `VITE_ICE_SERVERS` takes a JSON list of ICE servers. Without it, the page uses none.
- The test hook `window.__voice` lists each peer's client id and connection state.

## Acceptance Criteria
- [ ] AC-1: Two-way audio
  - Given two people on one board with fake microphones
  - When both click **Join voice**
  - Then each peer connection reaches `connected` and each side receives audio bytes within 3 seconds of the second join
- [ ] AC-2: Mute and leave
  - Given two people in voice
  - When person A clicks **Mute**, then **Leave voice**
  - Then B sees A as muted, A's sent audio stops while muted, and after the leave B holds no peer connection
- [ ] AC-3: Blocked microphone
  - Given a page whose microphone permission the browser refuses
  - When the person clicks **Join voice**
  - Then the page shows **Microphone blocked** and the presence keeps `voice: null`

## Non-Functional Requirements
- Audio flows within 3 seconds of the second join on localhost.

## Dependencies
- REQ-002.

## Input Validation

- [ ] Input source: signals from `sync-server` and `VITE_ICE_SERVERS`
- [ ] Allowed character pattern: signals that `parseSignal` accepts. ICE server entries with `urls` strings
- [ ] maximum length: 16384 bytes per signal
- [ ] Failure behaviour: ignore a bad signal. Ignore a bad `VITE_ICE_SERVERS` value and use none
- [ ] Logging policy: none
