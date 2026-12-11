---
title: "Board model test coverage"
summary: "The unit test count and what the suite covers for board-model."
---
# Test coverage

The suite has 21 unit tests in one file, `test/test-req-001-board-schema.test.ts`. Run it with `pnpm exec vitest run` from `src/board-model`. All 21 tests pass.

The suite covers REQ-001 acceptance criteria AC-1 to AC-3. It also covers defaults, id rules, input limits, malformed remote notes, and merges between two documents.

No integration or end-to-end tests exist for this component.
