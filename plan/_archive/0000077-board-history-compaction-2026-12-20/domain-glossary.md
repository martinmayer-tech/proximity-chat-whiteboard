---
title: "Domain Glossary - Board history compaction"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.62.0"
---
# Domain Glossary - Board history compaction

**Feature:** 0000077-board-history-compaction
**Version:** 0.62.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Tombstone | A deleted Yjs item that the document keeps | deleted item | REQ-001 |
| History ratio | Stored state size divided by the size of a rebuilt copy | ratio | REQ-001 |
| History reset | Replacing a board's Yjs history with a rebuilt copy of its notes | reset, compaction | REQ-001 |
| Retired clocks | The merged state vector of every history a reset replaced | retired state vector | REQ-002 |
| Reapply | A client writing its differing notes into the reloaded board | recovery | REQ-002 |
| History archive | The table of old states that resets replaced | archive | REQ-003 |
