---
title: "Board model test coverage"
summary: "The unit test count and what the suite covers for board-model."
---
# Test coverage

The suite has 33 unit tests in 3 files. Run it with `pnpm exec vitest run` from `src/board-model`. All 33 tests pass.

- `test/test-req-001-board-schema.test.ts` holds 21 tests. They cover REQ-001 AC-1 to AC-3 of 0000001, plus defaults, id rules, input limits, malformed remote notes, and merges.
- `test/test-req-001-presence-schema.test.ts` holds 8 tests. They cover REQ-001 AC-1 to AC-3 of 0000004, the size constant, `readPresence`, and colour contrast.
- `test/test-req-001-voice-presence.test.ts` holds 4 tests. They cover REQ-001 AC-1 to AC-3 of 0000005, the voice field, the signal shapes, and the 16384-byte cap.

No integration or end-to-end tests exist for this component.
