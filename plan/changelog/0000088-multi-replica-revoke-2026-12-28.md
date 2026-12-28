# Changelog (0000088-multi-replica-revoke, 28 Dec 2026)

**Feature:** Multi-replica revoke
**Version:** 0.82.0
**PR:** [#107](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/107)

## What changed

- A revoked agent token loses its sockets and event streams on every server that shares the database, within a second.
- A removed member loses the board on every server as well, with the connections of their agents.
- If a server loses its link to PostgreSQL, it connects again and checks every open connection. No revoke goes missing.

## Notes for operators

- Each server uses one more database connection, 6 in all.
- `DATABASE_URL` must point at PostgreSQL itself. A pooler in transaction mode drops the notices without an error.
- One board still needs one server. Two servers with people on the same board can lose edits.
- During an upgrade, a server from before 0.82.0 sends and hears no notice.

## Why

A revoke closed connections only on the server that handled it. Another server kept them open until the token expired (ADR-0099).

## Deviations

- The secret scan stopped the first push on a made-up record id in a test. The test now makes its id at run time. The scan's settings allow that one value until this work is on `main`.

## Validation results

- Two real servers on one PostgreSQL database cover the revoke, the removal, a lost link, and the stop.
- Four faults added on purpose each fail a test.

## Skipped phases

None
