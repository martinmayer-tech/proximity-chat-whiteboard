---
title: "Acceptance Evidence - 0000044-mcp-client-hardening"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000044-mcp-client-hardening

**Decision:** accepted by the agent. Unit runs and a real stdio run verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 237 unit and integration tests, PostgreSQL tests included, and 41 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 1 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/agent-mcp/test/test-req-001-no-redirects.test.ts`: AC-1 at line 13 |
| REQ-002 | `src/agent-mcp/test/test-req-002-body-errors.test.ts`: AC-1 at line 22, AC-2 at line 32, AC-3 at line 38 |
| REQ-003 | `src/agent-mcp/test/test-req-003-reply-before-exit.test.ts`: AC-1 at line 18 |

## Security

- No critical or high finding stays open.
- Mitigated, medium: the token followed a redirect (S-4401).
- Mitigated, low: unchecked success bodies (S-4402).
- Mitigated, low: replies lost at stdin close (S-4403).
- Accepted, low: a hung call delays exit by up to 10 seconds (S-4404).

## Execution evidence

- The pass 2 probe closed stdin 300 ms into a 2-second call. The process now sends the reply for call 2, then exits with code 0 after 2287 ms. Before, it exited with no reply.
- The first clean clone failed because PostgreSQL had stopped with a worker restart. With PostgreSQL running again, the second clean clone passed.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 2 in `src/agent-mcp/docs/`, and ADR-0034.
- One inline cycle against `writing-standards.md`. It cut `architecture-overview.md` under its word limit.
- Final `prose-check.mjs check` exit code: 0.
