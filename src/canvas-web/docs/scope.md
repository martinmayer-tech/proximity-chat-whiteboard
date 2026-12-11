---
title: "Scope - canvas-web"
summary: "The requirements canvas-web covers and the work it defers."
---
# Scope

Features: 0000001-shared-canvas-skeleton to 0000005-voice-chat-mesh.

## In scope

- Board name from the URL hash and the connection banner (REQ-002).
- Pan and zoom on an unbounded canvas (REQ-003).
- Add, edit, and move notes, and the first-run hint (REQ-004).
- The offline copy in IndexedDB (0000002).
- Sign-in through Keycloak (0000003).
- Live named cursors of other people (0000004 REQ-003).
- Join, mute, and leave voice over a WebRTC mesh, and the blocked microphone message (0000005 REQ-003).

## Out of scope

- Note deletion.
- Speaking indicators, input device choice, positional audio, and hearing range.
- A mesh size cap, video, and TURN servers.
- Avatars, selection highlights, and follow mode.
