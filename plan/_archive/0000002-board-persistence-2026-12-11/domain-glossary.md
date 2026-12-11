---
title: "Domain Glossary - Board persistence"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.2.0"
---
# Domain Glossary - Board persistence

**Feature:** 0000002-board-persistence
**Version:** 0.2.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Board | One shared infinite canvas, stored as one Yjs document | canvas | all |
| Board name | The Hocuspocus document name `board:{id}` | document name | sync-server, canvas-web |
| Board state | The encoded Yjs update that holds a whole board | document state | sync-server |
| Stored board | A row in `board_documents` with the latest board state | none | sync-server |
| Migration | A numbered SQL file that `sync-server` applies once at start | none | sync-server |
| Memory mode | A `sync-server` run with no `DATABASE_URL` that keeps boards only in memory | none | sync-server |
| Offline copy | The IndexedDB store of a board in one browser | local copy | canvas-web |
