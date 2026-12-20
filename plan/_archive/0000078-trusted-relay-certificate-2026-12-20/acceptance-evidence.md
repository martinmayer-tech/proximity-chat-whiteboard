---
title: "Acceptance Evidence - 0000078-trusted-relay-certificate"
summary: "Checks, security findings, and execution evidence for the trusted relay certificate."
---
# Acceptance evidence - 0000078-trusted-relay-certificate

**Decision:** accepted by the agent. The TLS relay run trusts a run-time CA and checks the relay certificate with no ignore flag.

## Checks

| Check | Result |
|-------|--------|
| Library audit | No dependency change. CI installs `libnss3-tools` |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 386 passed in a clean clone |
| E2E | 53 passed in a clean clone |
| Local relay runs | TLS run passed with the CA trusted, failed without it. Plain run passed |
| Archetype gates | none installed |
| Self-correction | 1 (a stray brace in the script's output path) |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1 | `src/canvas-web/src/test-req-001-trusted-relay-certificate.test.ts` |
| REQ-001 | AC-2 | `src/canvas-web/e2e-turn/test-req-002-relay-call.spec.ts` with `TURN_TRANSPORT=tls` |

## Security

No critical or high finding. Three low findings. The test CA lasts one day, and the script deletes its key right after signing.

## Execution evidence

- `openssl verify` accepted the relay certificate against the test CA.
- The TLS relay call passed with the CA in NSS and failed with it removed.
- Not verifiable before merge: the same run on the CI runner.

## Docs edit pass

5 changed docs, 1 cycle, 1 change, prose-check exit 0.
