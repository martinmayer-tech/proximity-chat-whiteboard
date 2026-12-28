# Changelog (0000081-archive-retention, 28 Dec 2026)

**Feature:** Archive retention
**Version:** 0.78.0
**PR:** [#103](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/103)

## Before you upgrade

The first history reset of each board after the upgrade deletes its archived states past the limit, for good. If you want to keep them all, copy the table first:

```sql
CREATE TABLE board_history_archive_copy AS SELECT * FROM board_history_archive;
```

## What changed

- Each history reset trims the archive of its board.
- It keeps the 3 newest states, and the last state of each of the 7 latest UTC days with a reset.
- A board holds at most 9 archived states, which is up to 36 MiB.

## Why

A member can force about 120 resets an hour, and nothing deleted an archived state. One board could fill the disk (ADR-0077, ADR-0095).

## Deviations

- The design first gave a limit of 10 rows. The newest state is also the last of its day, so the limit is 9.

## Validation results

- Tests against PostgreSQL 16 cover the limit, a burst of 20 resets, another board, a failed reset, and a time zone far from UTC.

## Skipped phases

None
