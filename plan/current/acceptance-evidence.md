---
title: "Acceptance Evidence - 0000043-note-text-schema"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000043-note-text-schema

**Decision:** accepted by the agent. Unit runs on real Yjs replicas verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 232 unit and integration tests, PostgreSQL tests included, and 41 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/board-model/test/test-req-001-embed-repair.test.ts`: AC-1 at line 17, AC-2 at line 26, AC-3 at line 35 |
| REQ-002 | `src/board-model/test/test-req-002-exact-text-type.test.ts`: AC-1 at line 18, AC-2 at line 22 |
| REQ-003 | `src/board-model/test/test-req-003-well-formed-text.test.ts`: AC-1 at line 13, AC-2 at line 22, AC-3 at line 33 |

## Security

- No critical or high finding stays open.
- Mitigated, medium: embeds shifted edits (S-4301).
- Mitigated, low: markup showed as text (S-4302).
- Mitigated, low: lone surrogates split replicas (S-4303).
- Accepted, low: repeated embeds force whole replaces (S-4304).

## Execution evidence

- The pass 2 model probe now reads "hello there" after a set and after a commit. Before, both read "hellothered".
- The `Y.XmlText` note now stays out of `listNotes`, and a set on it throws. Before, it read `<b>abc</b>`.
- A lone surrogate now reads "x�y" on both replicas. Before, replica A kept the lone half.
- The fuzz probe of 1500 runs across 3 replicas found 0 errors and 0 divergent replicas.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 2 in `src/board-model/docs/`, and ADR-0033.
- One inline cycle against `writing-standards.md`. It cut `architecture-overview.md` under its word limit.
- Final `prose-check.mjs check` exit code: 0.
