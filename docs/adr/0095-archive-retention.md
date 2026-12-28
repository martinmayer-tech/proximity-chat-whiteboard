---
title: "ADR 0095: Archive retention"
summary: "Each history reset trims the board's archive to its 3 newest states and one state for each of 7 days."
status: "proposed"
component: "sync-server"
version: "0.78.0"
---
# ADR-0095 - Archive retention

**Feature:** 0000081-archive-retention
**Decided by:** agent
**Date:** 2026-12-28T01:43:33Z

## Context

Each history reset archives the old board state, up to 4 MiB (ADR-0077). Nothing deleted a row. A member can force about 120 resets an hour, so one board could fill the disk.

## Decision

- Each reset keeps the 3 newest archive rows of its board.
- It also keeps the last row of each of the 7 latest UTC days that hold a reset. A board holds at most 10 rows.
- The delete runs in the transaction of the reset.
- The rule counts days with a reset, not calendar days. A quiet board keeps its old states.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep the newest 10 rows | One line of SQL | A member pushes every good state out in 5 minutes | The archive exists to undo damage |
| Delete rows after 30 days | Common | A burst in one day has no bound, and a quiet board loses its only copy | It misses the goal in both ways |
| Cap resets per hour | No deletion | The history then grows in memory instead | ADR-0077 needs the resets |
| A setting for the limit | An operator can choose | One more value to test, and nobody asked for it | The fixed rule covers local use |

## Consequences

**Positive:** a board holds at most 40 MiB of archive, and a burst leaves the states of earlier days.

**Negative:** the server now deletes archived states for good. The first reset after the upgrade trims a board that already holds more.

**Risks:** a member who forces resets on 7 separate days pushes out everything older.
