---
title: "Domain Glossary - Sync request caps"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.72.0"
---
# Domain Glossary - Sync request caps

**Feature:** 0000093-sync-request-caps
**Version:** 0.72.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Sync request | A Yjs sync step 1 message, which asks the server for every update the client lacks | step 1 | REQ-001 |
| Slow reader | A client whose socket holds more unsent bytes than the board cap | - | REQ-001 |
