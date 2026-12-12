---
title: "Domain Glossary - Agent tokens"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.16.0"
---
# Domain Glossary - Agent tokens

**Feature:** 0000030-agent-tokens
**Version:** 0.16.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Agent token | A JWT that `sync-server` signs for an agent, with a board scope and an access level | token | REQ-001 to REQ-004 |
| Token record | The row in `agent_tokens` that makes a token usable until it is revoked | record | REQ-002 to REQ-004 |
| Owner | The person who issued a token, by Keycloak subject | issuer | REQ-002, REQ-003 |
| Scope | The board ids and the access level of a token | grant | REQ-001, REQ-004 |
| Live token | A token with a record that is neither revoked nor expired | active token | REQ-002, REQ-003 |
| Revoke | Set `revoked_at` on a record and close the token's connections | revocation | REQ-002 to REQ-004 |
