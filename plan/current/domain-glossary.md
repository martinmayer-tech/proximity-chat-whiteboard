---
title: "Domain Glossary - Voice chat"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.5.0"
---
# Domain Glossary - Voice chat

**Feature:** 0000005-voice-chat-mesh
**Version:** 0.5.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Board | One shared infinite canvas, stored as one Yjs document | canvas | all |
| Presence | The short-lived state of one person on a board: user, cursor, and voice | awareness state | all |
| Voice peer | A person on the same board whose presence has a non-null `voice` | peer | sync-server, canvas-web |
| Mesh | The set of peer connections between all voice peers on a board | none | canvas-web |
| Signal | A stateless message with an SDP description or ICE candidate for one voice peer | signalling message | board-model, sync-server, canvas-web |
| Rate cap | The most messages of one kind that `sync-server` accepts from a connection per second | rate limit | sync-server |
| Muted | A voice peer whose microphone track is off | none | board-model, canvas-web |
