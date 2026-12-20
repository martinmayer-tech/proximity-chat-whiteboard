---
title: "Security Report - 0000078-trusted-relay-certificate"
summary: "Security review of the trusted relay certificate."
---
# Security report - 0000078-trusted-relay-certificate

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| The test CA stays trusted in the runner user's NSS store | `src/canvas-web/scripts/test-relay-certs.sh` | Low | Mitigated. The CA lasts one day, its key goes right after signing, and the runner ends with the job |
| A script run on a developer machine adds the CA to that user's store | `src/canvas-web/scripts/test-relay-certs.sh` | Low | Not mitigated. The header names the effect. The CA key does not survive, so no one can sign with it |
| The workflow installs a package | `.github/workflows/app-ci.yml` | Low | Mitigated. `libnss3-tools` comes from the runner's Ubuntu mirror |

No credential appears in the repo. The relay key stays in the runner temp folder.

## Risk register cross-check

- R-001 runner lacks certutil: mitigated by the install step.
- R-002 Chromium uses another store: mitigated. The local negative run failed without the CA.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. A real host needs a certificate that browsers trust (ADR-0073).
