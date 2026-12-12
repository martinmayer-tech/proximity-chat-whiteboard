---
title: "Domain Glossary - Event stream guards"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.21.0"
---
# Domain Glossary - Event stream guards

**Feature:** 0000041-event-stream-guards
**Version:** 0.21.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Event stream | The agent WebSocket at `/api/v1/boards/{id}/events` | stream | REQ-001 to REQ-003 |
| Stream cap | The most streams one token may hold open | - | REQ-003 |
| Token cap | The most live tokens one person may hold | live-token cap | REQ-004 |
| Owner lock | A PostgreSQL transaction advisory lock keyed on the owner id | - | REQ-004 |
