---
title: "Risk Register - Voice chat"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.5.0"
---
# Risk Register - Voice chat

**Feature:** 0000005-voice-chat-mesh
**Version:** 0.5.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A client sends signals to a browser that never joined voice | medium | medium | `sync-server` routes only between two voice peers on one board | open |
| R-002 | security | A client floods a peer or the server with messages | medium | medium | Rate caps of 30 awareness updates and 60 signals per second, and a 16 KB signal cap | open |
| R-003 | compliance | Peers learn each other's network addresses | high | low | ADR-0009 accepts it for a local stack. TURN relay stays out of scope | accepted |
| R-004 | technical | Two offers cross and stall the connection | low | medium | The lower client id always offers | open |
| R-005 | technical | The browser blocks remote audio playback | medium | medium | Audio elements start after the join click | open |
| R-006 | operational | A large mesh overloads browsers | medium | medium | Row 7 closes distant connections | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Headless Chromium with a fake microphone completes a local WebRTC call | The voice e2e test checks only signalling | open |
| A-002 | Host ICE candidates connect two browsers on one machine and on a GitHub runner | CI needs a local STUN server | open |
