---
title: "Domain Glossary - Failure messages"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.14.0"
---
# Domain Glossary - Failure messages

**Feature:** 0000028-failure-messages
**Version:** 0.14.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Refusal | The server's decision not to sync a board with this page, with a reason | refused connection | REQ-001, REQ-002 |
| Refusal reason | The short code the server sends, such as `origin-not-allowed` | reason | REQ-001, REQ-002 |
| Board start | The PixiJS renderer start inside `BoardView.create` | start | REQ-003 |
| Context loss | The browser takes back the board's WebGL context | lost context | REQ-003 |
