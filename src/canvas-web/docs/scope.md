---
title: "Scope - canvas-web"
summary: "The requirements canvas-web covers and the work it defers."
---
# Scope

Features: 0000001-shared-canvas-skeleton to 0000026-production-build-hardening.

## In scope

- Board name from the URL hash and the connection banner (REQ-002). The banner names a refusal's cause (0000028).
- Pan and zoom on an unbounded canvas (REQ-003).
- Add, edit, and move notes, and the first-run hint (REQ-004).
- The offline copy in IndexedDB (0000002).
- Sign-in through Keycloak (0000003).
- Live named cursors of other people (0000004 REQ-003).
- Join, mute, and leave voice through the proximity service, who is in voice, and why voice is off (0000121 REQ-002).
- The place that a person speaks and listens from: cursor, last cursor, then the centre of the view (0000006 REQ-001).
- The e2e helper that closes each test's browser contexts (0000006 REQ-003).
- The Content-Security-Policy of the built page, and test hooks on the dev server only (0000026).
- One selected note, and its deletion by key or button (0000027).
- The board start limit, the start and stop messages, and the 2D canvas fallback (0000028).
- Library chunks and a 500 kB limit per chunk (0000029).
- Return from registration to the invited board (0000096).
- The member panel, invite links, and the refused page (0000095).

## Out of scope

- Undo, a trash bin, and selecting more than one note.
- Speaking indicators, input device choice, volume per voice, and room reverb.
- Video, and the relay of the media server.
- Text messages of the space. The service offers them, but the board shows none.
- Avatars, selection highlights, and follow mode.
