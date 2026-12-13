# Security Report - HTTP body limits

**Feature:** 0000062-http-body-limits
**Version:** 0.35.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server, agent-mcp
**Review Scope:** the diff against `origin/main`

The feature changes how `sync-server` reads JSON bodies and how the specs name the text unit. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-6201 | low | availability | sync-server | A client can make the server read up to 1 MiB per request before it answers 413 | The request timeout and the agent rate cap still apply | accepted |
| S-6202 | low | availability | sync-server | A body past 1 MiB still ends in a reset | The cap bounds the bytes read. Clients get 413 for any body up to 1 MiB | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
