---
title: "Security Report - 0000079-idle-board-unload"
summary: "Review of the unload: lost edits and memory that a person can hold."
---
# Security report - 0000079-idle-board-unload

Critical: 0 | High: 0 | Medium: 0 | Low: 0

## What the agent checked

- **Lost edits:** a board with a failed store, or with a reset in progress, stays loaded.
- **Memory:** a person who leaves a board holds none of it.
- **Counter:** `openBoards()` has no route, so nobody outside can read it.
- **Credentials and libraries:** no change.

## Open

- None.
