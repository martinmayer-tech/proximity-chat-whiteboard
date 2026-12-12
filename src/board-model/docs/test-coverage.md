---
title: "Board model test coverage"
summary: "The unit test count and what the suite covers for board-model."
---
# Test coverage

The suite has 46 unit tests in 8 files. Run it with `pnpm exec vitest run` from `src/board-model`. All 46 tests pass.

- `test/test-req-001-board-schema.test.ts` holds 21 tests. They cover REQ-001 AC-1 to AC-3 of 0000001, plus defaults, id rules, input limits, malformed remote notes, and merges.
- `test/test-req-001-presence-schema.test.ts` holds 8 tests. They cover REQ-001 AC-1 to AC-3 of 0000004, the size constant, `readPresence`, and colour contrast.
- `test/test-req-001-voice-presence.test.ts` holds 4 tests. They cover REQ-001 AC-1 to AC-3 of 0000005 and `readPresence` with a voice field.
- `test/test-req-001-voice-position.test.ts` holds 3 tests. They cover REQ-001 AC-1 to AC-3 of 0000007. They check that `parseVoice` keeps a valid voice position and rejects a malformed one. A voice without one gets no `position` field.
- `test/test-req-001-delete-note.test.ts` holds 3 tests. They cover REQ-001 AC-1 to AC-3 of 0000027: a removal, a missing id with no update, and a deletion that wins over a concurrent edit.
- `test/test-req-001-surrogate-safe-text.test.ts` holds 3 tests. They cover REQ-001 AC-1 to AC-3 of 0000034: emoji that share a high or low surrogate, and the cut at 2,000.
- `test/test-req-002-merged-text-edit.test.ts` holds 3 tests. They cover REQ-002 AC-1 to AC-3 of 0000034: an unchanged commit, edits in two places, and a deleted note.
- `test/test-req-001-malformed-presence.test.ts` holds 1 test. It covers REQ-001 AC-1 of 0000042: `stampPresence` gives no presence for primitives, `null`, and arrays.

No integration or end-to-end tests exist for this component.
