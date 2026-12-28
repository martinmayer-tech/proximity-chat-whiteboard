---
title: "Proximity client purpose"
summary: "What proximity-client does, and what it does not own."
---
# Purpose

`proximity-client` is the browser SDK of proximity chat (ADR-0100, ADR-0102). A page joins a space, moves, talks, and types with a few calls. The page needs no WebRTC code and no framework.

It keeps the connection alive, places each voice, and tells LiveKit who may hear the person.

## Not responsible for

- Sign-in. The page passes its own access token.
- How people look on the page.
- Who may enter a space.
