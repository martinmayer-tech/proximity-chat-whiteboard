---
title: "Acceptance Evidence - 0000076-long-soak"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000076-long-soak

**Decision:** accepted by the agent. 100 clients edited one board for 10 minutes with no failed store and heap growth within bound. A separate CI job repeats it on each PR.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each criterion has a check named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. Lint, typecheck, and unit tests from a fresh clone |
| Tests, full suite | Pass. 359 unit and integration tests with PostgreSQL, and 53 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-long-soak-job.test.ts`: AC-1 at line 16. `src/sync-server/soak/board-soak.test.ts` with 100 clients for 600 seconds: AC-2 |

## Security

- No finding.

## Execution evidence

- Local long soak: 29,938 edits, 60 stores, 0 failures, and 637 KiB stored.
- Heap: 22.9 MiB warm, 36.9 MiB at the end. The bound allows 32 MiB of growth.
- The heap grew in a straight line with edits. Yjs keeps a struct for each overwritten edit, as `quirks.md` records.

## Docs edit pass

- `prose-check.mjs check` exit 0. `docs-check.mjs ship` ok after 3 cycles for word limits and sentence length.
