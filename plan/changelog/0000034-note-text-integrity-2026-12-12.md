# Changelog (0000034-note-text-integrity, 12 Dec 2026)

**Feature:** Note text integrity
**Version:** 0.19.0
**PR:** [#21](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/21). The north-star skill sets the link in its post-merge commit

## What changed

- `setNoteText` never splits a surrogate pair, so emoji edits no longer turn into U+FFFD for everyone (ADR-0026).
- `listNotes` never cuts long text inside a surrogate pair.
- `board-model` adds `beginTextEdit`. Its commit writes only the range the person changed.
- The note editor in `canvas-web` commits through it, so edits that others make while it is open survive.

## Why

The human asked for a bug hunt. Its first pass found both bugs with probes on real Yjs replicas (ADR-0025).

## Deviations

- REQ-003 AC-3 passed before the editor change, because REQ-001 already fixed the emoji path. A run against the old `board-model` showed it failing.

## Validation results

- 217 tests pass in a clean clone with PostgreSQL: 45 `board-model`, 59 `canvas-web` unit, 9 `agent-mcp`, 63 `sync-server`, 41 end-to-end.
- Fuzz runs of 20000 emoji edits and 20000 concurrent edit pairs found no mismatch.
- The security review found no critical or high issue.

## Skipped phases

None
