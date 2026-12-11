---
title: "Board model test coverage"
summary: "The unit test count and what the suite covers for board-model."
---
# Test coverage

The suite has 29 unit tests in 2 files. Run it with `pnpm exec vitest run` from `src/board-model`. All 29 tests pass.

- `test/test-req-001-board-schema.test.ts` holds 21 tests. They cover REQ-001 AC-1 to AC-3 of 0000001, plus defaults, id rules, input limits, malformed remote notes, and merges.
- `test/test-req-001-presence-schema.test.ts` holds 8 tests. They cover REQ-001 AC-1 to AC-3 of 0000004, the size constant, `readPresence`, and colour contrast.

No integration or end-to-end tests exist for this component.
