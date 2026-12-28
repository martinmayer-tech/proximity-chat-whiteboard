---
title: "Security Report - 0000081-archive-retention"
summary: "Review of the archive trim: deletion scope, forced resets, and injection."
---
# Security report - 0000081-archive-retention

Critical: 0 | High: 0 | Medium: 0 | Low: 1

## What the agent checked

- **Disk use:** a member can no longer grow the archive of a board past 9 rows.
- **Deletion scope:** the statement names one board, through a query parameter. A test proves that other boards keep their rows.
- **Forced resets:** a burst can't push out the states of earlier days.
- **Atomic change:** the insert, the trim, and the new state commit together. Fault tests cover a failed trim and a failed store.
- **Credentials and libraries:** no change.

## Open

- **Low:** a member who forces resets on 7 separate days pushes out every older state. ADR-0095 accepts this, because an owner can remove the member within that week.
