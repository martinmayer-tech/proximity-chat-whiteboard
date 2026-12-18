---
title: "Domain Glossary - Short-lived TURN credentials"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.56.0"
---
# Domain Glossary - Short-lived TURN credentials

**Feature:** 0000070-short-lived-turn-credentials
**Version:** 0.56.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| TURN secret | The secret that `sync-server` and coturn share to sign and check credentials | `TURN_SECRET`, static auth secret | REQ-001, REQ-003 |
| Short-lived credential | A TURN username and password pair that stops working at its expiry time | TURN REST credential | REQ-001, REQ-002 |
