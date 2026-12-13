# Changelog (0000046-editor-input-fixes, 12 Dec 2026)

**Feature:** Editor input fixes
**Version:** 0.28.0
**PR:** [#30](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/30). The north-star skill sets the link in its post-merge commit

## What changed

- Only the `unauthorised` refusal signs the person out (ADR-0036). A refused origin or board name keeps the sign-in and shows the banner.
- The note editor ignores Enter and Escape during an input method composition, so words finish.
- When the editor closes by a key, the canvas takes focus. Delete and Backspace then reach the selected note.

## Why

The second bug hunt pass found these three input faults in `canvas-web` (ADR-0028).

## Deviations

None

## Validation results

- 290 tests pass in a clean clone with PostgreSQL: 54 `board-model`, 74 `canvas-web` unit, 17 `agent-mcp`, 100 `sync-server`, 45 end-to-end.
- The three pass 2 probes now get the expected result.
- The security review found no open critical or high issue.

## Skipped phases

None
