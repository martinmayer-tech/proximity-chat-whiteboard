---
title: "Purpose - canvas-web"
summary: "What canvas-web does for people and what it does not own."
---
# Purpose

canvas-web is the browser app that people use to work on a board. It renders one board with PixiJS and edits its notes.

canvas-web does these things:

- Signs people in and out through Keycloak, and shows the user's name.
- Shows a board's members, lets its owner invite and remove people, and joins a board through an invite link (ADR-0093).
- Renders the board with pan and zoom on one full-window canvas.
- Adds, edits, and moves notes.
- Shows a banner while the sync connection is down.
- Keeps an offline copy of each board in IndexedDB.
- Sends the local cursor and draws the others' cursors with their names and colours.
- Lets people join, mute, and leave voice on a board. Audio flows peer to peer over WebRTC (ADR-0009).
- Plays each remote voice from the direction of its cursor, quieter with distance (ADR-0010).
- Links and plays only voices within a hearing radius of 2000 world units (ADR-0011).

canvas-web opens each board through a sync connection to sync-server. It keeps a local Yjs replica of the board. It writes note data only through board-model.

canvas-web owns no board data. sync-server hosts the data, and board-model defines its shape and rules.
