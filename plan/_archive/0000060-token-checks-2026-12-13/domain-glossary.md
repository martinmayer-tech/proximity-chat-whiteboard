---
title: "Domain Glossary - Token checks"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.33.0"
---
# Domain Glossary - Token checks

**Feature:** 0000060-token-checks
**Version:** 0.33.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Second check | The agent token check that runs again after a write's body arrives | recheck | REQ-001 |
| Revoke close | Close code 4401 with reason `token-revoked` on a revoked agent's WebSocket | revoke code | REQ-003 |
