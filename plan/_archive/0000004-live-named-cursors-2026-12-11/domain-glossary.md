---
title: "Domain Glossary - Live named cursors"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.4.0"
---
# Domain Glossary - Live named cursors

**Feature:** 0000004-live-named-cursors
**Version:** 0.4.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Board | One shared infinite canvas, stored as one Yjs document | canvas | all |
| Presence | The short-lived state of one person on a board: user and cursor | awareness state | board-model, sync-server, canvas-web |
| Cursor | A person's pointer position in world units, or `null` when off the canvas | pointer | board-model, canvas-web |
| Remote cursor | Another person's cursor drawn with an arrow and a name label | peer cursor | canvas-web |
| Stamping | `sync-server` replacing the `user` of a state with the connection user | none | sync-server |
| User colour | The fixed colour that `colourForUser` picks for a user id | colour | board-model, canvas-web |
| Connection user | The user id and name that `sync-server` keeps for one connection | user | sync-server |
