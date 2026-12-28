---
title: "Acceptance Evidence - 0000096-registration-policy"
summary: "Checks, security findings, and execution evidence for the registration policy."
---
# Acceptance evidence - 0000096-registration-policy

**Decision:** accepted by the agent. The CI Compose job proves the inbox, the kept accounts, and the upgrade steps.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no dependency change. Compose adds the Mailpit image, pinned to a digest |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 726 passed in a clean clone, and 24 PostgreSQL tests skipped there |
| PostgreSQL | 307 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 54 passed in the same clone |
| Sign-in suite | 10 specs passed in Chromium with Keycloak 26.4, on the final code |
| Compose | CI job `compose` passed on commit 512bea2, because this session has no Docker |
| Archetype gates | none installed |
| Self-correction | 4 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-001-account-policy.test.ts`, `src/canvas-web/e2e-auth/test-req-001-registration.spec.ts` |
| REQ-002 | AC-1, AC-2, AC-3 | `src/sync-server/test/test-req-001-account-policy.test.ts`, `src/sync-server/scripts/account-smoke.ts` |
| REQ-003 | AC-1, AC-2, AC-3 | `src/canvas-web/src/test-req-003-sign-up-return.test.ts`, `src/canvas-web/e2e-auth/test-req-001-registration.spec.ts` |

## Security

No critical, high, or medium finding. An independent review found 8 lesser faults, and each has a fix or a corrected document. One low risk stays open: anyone who knows a username can keep that account waiting.

## Execution evidence

- A browser registered an invited person through Keycloak and the mail link, with one tab and with two.
- A script measured the wait after failed sign-ins.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
