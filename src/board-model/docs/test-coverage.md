---
title: "Board model test coverage"
summary: "The unit test count and what the suite covers for board-model."
---
# Test coverage

## Mutation score

`pnpm run mutation` runs Stryker on `src/` (ADR-0082). It fails below the break threshold. The App CI `mutation` job runs it on each pull request.

| Measured on 2026-12-20 | Break threshold |
|------------------------|-----------------|
| 92.87% | 92% |

The first run scored 78.15%. Tests in `test-req-002-*-survivors.test.ts` raised it. These survivors remain, and each is equivalent or unreachable:

- `history.ts`: 7. A clock offset that `Math.max` absorbs, guards whose catch returns the same empty map, and a `destroy()` on a copy that nobody returns.
- `notes.ts`: 41. Zero-length inserts and deletes, reads past the string end, and unique ids that never compare equal. The branch at line 365 is unreachable behind the line 352 guard. Row 67 removes it.
- `presence.ts`: 3. Type checks that `Number.isFinite` or the colour list already cover.
- `signal.ts`: 10. Type checks that `Number.isSafeInteger` covers, and a JSON guard that the `t` check repeats.

## Measured coverage

`pnpm run test` in this package measures V8 coverage of `src/` (ADR-0081). It fails below the floor.

| Metric | Measured on 2026-12-20 | Floor |
|--------|------------------------|-------|
| Lines | 97.82% | 97% |
| Branches | 89.38% | 89% |
| Functions | 98.36% | 98% |
| Statements | 93.63% | 93% |

The suite has 54 unit tests in 11 files. Run it with `pnpm exec vitest run` from `src/board-model`. All 54 tests pass.

- `test/test-req-001-board-schema.test.ts` holds 21 tests. They cover REQ-001 AC-1 to AC-3 of 0000001, plus defaults, id rules, input limits, malformed remote notes, and merges.
- `test/test-req-001-presence-schema.test.ts` holds 8 tests. They cover REQ-001 AC-1 to AC-3 of 0000004, the size constant, `readPresence`, and colour contrast.
- `test/test-req-001-voice-presence.test.ts` holds 4 tests. They cover REQ-001 AC-1 to AC-3 of 0000005 and `readPresence` with a voice field.
- `test/test-req-001-voice-position.test.ts` holds 3 tests. They cover REQ-001 AC-1 to AC-3 of 0000007. They check that `parseVoice` keeps a valid voice position and rejects a malformed one. A voice without one gets no `position` field.
- `test/test-req-001-delete-note.test.ts` holds 3 tests. They cover REQ-001 AC-1 to AC-3 of 0000027: a removal, a missing id with no update, and a deletion that wins over a concurrent edit.
- `test/test-req-001-surrogate-safe-text.test.ts` holds 3 tests. They cover REQ-001 AC-1 to AC-3 of 0000034: emoji that share a high or low surrogate, and the cut at 2,000.
- `test/test-req-002-merged-text-edit.test.ts` holds 3 tests. They cover REQ-002 AC-1 to AC-3 of 0000034: an unchanged commit, edits in two places, and a deleted note.
- `test/test-req-001-malformed-presence.test.ts` holds 1 test. It covers REQ-001 AC-1 of 0000042: `stampPresence` gives no presence for primitives, `null`, and arrays.
- `test/test-req-001-embed-repair.test.ts` holds 3 tests. They cover REQ-001 AC-1 to AC-3 of 0000043: a set and a commit on a text with an embed, and replicas that agree.
- `test/test-req-002-exact-text-type.test.ts` holds 2 tests. They cover REQ-002 AC-1 and AC-2 of 0000043: a `Y.XmlText` note leaves the list, and edits to it throw.
- `test/test-req-003-well-formed-text.test.ts` holds 3 tests. They cover REQ-003 AC-1 to AC-3 of 0000043: lone surrogates read as U+FFFD on both replicas.
- `test/test-req-001-overlong-note.test.ts` to `test/test-req-005-line-ends.test.ts` cover 0000061 (ADR-0043). They hold 8 tests. The tests cover a merged note, an edit start on 64,000 items, edge inserts, a second commit, an embed, and line ends.

No integration or end-to-end tests exist for this component.
- `test/test-req-001-listed-colour.test.ts`: a stamped colour reads, and free-form colours drop.
