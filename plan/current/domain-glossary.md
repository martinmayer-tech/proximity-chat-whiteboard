---
title: "Domain Glossary - Agent API"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.17.0"
---
# Domain Glossary - Agent API

**Feature:** 0000031-agent-api
**Version:** 0.17.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Note route | A JSON route under `/api/v1/boards/{id}/notes` | REST route | REQ-001, REQ-002 |
| Event stream | The WebSocket at `/api/v1/boards/{id}/events` that sends the note list | stream | REQ-001, REQ-003 |
| Direct connection | A Hocuspocus server-side connection that edits a loaded document | server connection | REQ-002, REQ-003 |
| Board copy | A Yjs document that holds the board's state while the server tries an edit | copy | REQ-002 |
| Rate cap | The limit of 20 requests per second per token | request cap | REQ-001, REQ-002 |
