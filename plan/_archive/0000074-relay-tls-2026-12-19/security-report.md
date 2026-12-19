# Security Report - Relay TLS

**Feature:** 0000074-relay-tls
**Version:** 0.59.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web, Compose, CI
**Review Scope:** the diff against `origin/main`

The feature lets coturn serve TURN over TLS on port 5349. Compose turns TLS on only when it can read a certificate. It falls back to plain relay otherwise.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| SEC-001 | low | Test config | canvas-web e2e | The TLS run launches Chromium with `--ignore-certificate-errors` for a self-signed certificate | Keep the flag in the TLS test run only. A real host needs a trusted certificate | accepted |
| SEC-002 | low | Secrets | CI | CI makes its key world-readable so the coturn container can read it | The key lives only in the runner temp folder and lasts one job | accepted |

No private key enters the repository. `.gitignore` covers `deploy/turn-certs/`.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
