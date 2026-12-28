---
title: "Security Report - 0000115-proximity-server"
summary: "Review of the proximity service, its SDK, and the new stack parts."
---
# Security report - 0000115-proximity-server

Critical: 0 | High: 0 | Medium: 0 | Low: 0

## What the agent checked

- **Sign-in:** signature, issuer, audience, client, and expiry of each token, with real Keycloak tokens.
- **Tickets:** random, hashed in memory, tied to a person and a space, one use, and 60 seconds.
- **Two apps:** no route, socket, or room reaches the data of another app.
- **Audio:** the speaker's browser allows each listener, and LiveKit holds that list.
- **Limits:** connections, frames, messages, spaces, and calls each have one.
- **Logs:** ids and codes only, with no token, ticket, text, or name.
- **Fixed before the merge:** 6 findings of the security review and 7 of the service review. Three appeared in both.

## Open

- None.
