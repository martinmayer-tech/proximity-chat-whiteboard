---
title: "Acceptance Evidence - 0000092-relay-peer-limits"
summary: "Checks, security findings, and execution evidence for the relay peer limits."
---
# Acceptance evidence - 0000092-relay-peer-limits

**Decision:** accepted by the agent. The relay refuses special-use peers and TCP relay, sets quotas, and the CI relay proves the refusals.

## Checks

| Check | Result |
|-------|--------|
| Library audit | No new dependency |
| Lint | pass |
| Typecheck | pass |
| Unit tests | pass in a clean clone, except the known local `test-req-002-error-log` timeout. CI `unit` passed on PR 91 |
| E2E | CI `e2e` passed on PR 91, with the relay check and both relay suites |
| Archetype gates | none installed |
| Self-correction | 3 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2, AC-3 | `src/canvas-web/src/test-req-001-relay-peer-limits.test.ts` |
| REQ-002 | AC-1, AC-2 | `src/canvas-web/relay-check/test-req-002-relay-peer-refusal.test.ts`, in the App CI `e2e` job |

## Security

No critical or high finding. Three low findings are accepted in `security-report.md`.

## Execution evidence

- The CI relay check answered 403 for 10.0.0.1, 100.64.0.1, 169.254.169.254, 172.17.0.1, 192.168.1.1, and 0.0.0.1.
- The relay granted 127.0.0.1, and refused a TCP relay allocation.

## Docs edit pass

7 changed docs, 3 cycles for word limits, prose-check exit 0.
