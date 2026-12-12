---
title: "Domain Glossary - Board size cap"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.11.0"
---
# Domain Glossary - Board size cap

**Feature:** 0000025-board-size-cap
**Version:** 0.11.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Board size | The byte length of a board's encoded Yjs state, as `Y.encodeStateAsUpdate` gives it | state size | REQ-001, REQ-002 |
| Size cap | The largest board size `sync-server` stores: 4 MiB | `MAX_BOARD_BYTES` | REQ-001, REQ-002 |
| Growing update | An update that makes the board size larger | - | REQ-001 |
