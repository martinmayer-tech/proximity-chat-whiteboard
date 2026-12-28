---
title: "Security Report - 0000089-owner-edit-rate-cap"
summary: "Review of the owner limits: bypass, races, and memory."
---
# Security report - 0000089-owner-edit-rate-cap

Critical: 0 | High: 0 | Medium: 1 | Low: 1

## What the agent checked

- **More tokens:** they no longer raise the limit of their owner.
- **Parallel calls:** the check and the charge of an edit run with no pause between them, so parallel edits can't share one budget twice.
- **Reads:** they count as well, from memory and from the store. The server checks again once the store answers.
- **Memory:** each limiter holds only the owners of the last window.
- **Credentials and libraries:** no change.

## Open

- **Medium, from before this row:** event streams have no limit per owner and no check for a slow reader. Entry 0000111 holds the work.
- **Low:** a call that starts within the budget may pass it once, by up to 4 MiB.
