# Security Report - Size check cost

**Feature:** 0000058-size-check-cost
**Version:** 0.30.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server
**Review Scope:** the diff against `origin/main`

The feature removes a per-keystroke state measure near the size cap. The cap keeps its bound. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-5801 | high | availability | sync-server | One typist near the cap stalled every board on the server | Past a measure, the check measures again only at the cap (`src/sync-server/src/limits.ts:82`) | mitigated |
| S-5802 | low | availability | sync-server | A board within a few updates of the cap still measures each update | A refusal closes the writer's board, and a reconnect costs a full sync | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
