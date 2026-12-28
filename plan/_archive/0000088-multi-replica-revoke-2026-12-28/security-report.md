---
title: "Security Report - 0000088-multi-replica-revoke"
summary: "Review of the shared revoke: who can send a notice, what a notice can do, and what a server can miss."
---
# Security report - 0000088-multi-replica-revoke

Critical: 0 | High: 0 | Medium: 0 | Low: 1

## What the agent checked

- **Sender:** only a holder of the database login can send a notice.
- **Effect:** a notice can close connections and nothing else. The server checks its shape and ignores a bad one.
- **Loss:** the notice commits with the change, and a check of all connections follows each connect.
- **SQL:** each value travels as a parameter.
- **Log:** a bad notice leaves no text in the log.
- **Credentials and libraries:** no change.

## Open

- **Low:** a pooler in transaction mode drops the notices without an error. The quirks name it.
