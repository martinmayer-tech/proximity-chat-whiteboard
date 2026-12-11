---
title: "Story Map - 0000002-board-persistence"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000002-board-persistence

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Keep a board | Store each board in PostgreSQL | US-001 | REQ-001 |
| Keep a board | Load a stored board after a restart | US-001 | REQ-001 |
| Keep a board | Create the tables on the first start | US-001 | REQ-001 |
| Keep a board | Exit with an error when PostgreSQL is down | US-001 | REQ-001 |
| Work offline | Keep a browser copy of each board | US-002 | REQ-002 |
| Work offline | Show the copy while the server is unreachable | US-002 | REQ-002 |
| Work offline | Merge offline edits on reconnect | US-002 | REQ-002 |
| Run the stack | Start PostgreSQL with Compose | US-003 | REQ-003 |
| Run the stack | Run the suites against PostgreSQL in CI | US-003 | REQ-003 |
| Run the stack | Back up and restore boards | none | gap: out of scope |

## Gaps

- Back up and restore boards: the brief excludes backups. The step goes to out of scope.
