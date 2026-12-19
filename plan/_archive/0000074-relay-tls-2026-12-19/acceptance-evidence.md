---
title: "Acceptance Evidence - 0000074-relay-tls"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000074-relay-tls

**Decision:** accepted by the agent. A browser call relayed media over TLS through coturn, and voice stats named the protocol. Two low findings stay accepted.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each criterion has a test named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. Lint, typecheck, and unit tests from a fresh clone |
| Tests, full suite | Pass. 343 unit tests, 9 skipped, and 53 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-relay-protocol.test.ts`: AC-1 at line 29, AC-2 at line 35 |
| REQ-002 | `src/canvas-web/src/test-req-002-tls-relay.test.ts`: lines 7, 15, and 26. The relay end-to-end suite with `TURN_TRANSPORT=tls` |

## Security

- SEC-001, low, accepted: the TLS test run ignores certificate errors.
- SEC-002, low, accepted: CI makes its one-job key readable by coturn.

## Execution evidence

- Plain relay: the relay suite passed against local coturn over UDP.
- TLS relay: the suite passed with only a `turns:` URL, and coturn logged 2 TLS allocations.
- Negative check: without the flag, Chromium dropped the self-signed connection and the run failed.

## Docs edit pass

- `prose-check.mjs check` exit 0. `docs-check.mjs ship` ok after 3 cycles for word limits and the registry.
