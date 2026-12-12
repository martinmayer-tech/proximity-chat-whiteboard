---
title: "Board model test coverage"
summary: "The unit test count and what the suite covers for board-model."
---
# Test coverage

The suite has 39 unit tests in 5 files. Run it with `pnpm exec vitest run` from `src/board-model`. All 39 tests pass.

- `test/test-req-001-board-schema.test.ts` holds 21 tests. They cover REQ-001 AC-1 to AC-3 of 0000001, plus defaults, id rules, input limits, malformed remote notes, and merges.
- `test/test-req-001-presence-schema.test.ts` holds 8 tests. They cover REQ-001 AC-1 to AC-3 of 0000004, the size constant, `readPresence`, and colour contrast.
- `test/test-req-001-voice-presence.test.ts` holds 4 tests. They cover REQ-001 AC-1 to AC-3 of 0000005 and `readPresence` with a voice field.
- `test/test-req-001-voice-position.test.ts` holds 3 tests. They cover REQ-001 AC-1 to AC-3 of 0000007. They check that `parseVoice` keeps a valid voice position and rejects a malformed one. A voice without one gets no `position` field.
- `test/test-req-001-delete-note.test.ts` holds 3 tests. They cover REQ-001 AC-1 to AC-3 of 0000027: a removal, a missing id with no update, and a deletion that wins over a concurrent edit.

No integration or end-to-end tests exist for this component.
