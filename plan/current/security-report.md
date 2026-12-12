# Security Report - Size cap estimate

**Feature:** 0000055-size-cap-estimate
**Version:** 0.22.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server
**Review Scope:** the diff against `origin/main`

The feature closes a way past the board size cap and lets a full board upload in one message. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-5501 | high | denial-of-service | sync-server | Scattered deletes grew a board to about 3 times its cap in memory and PostgreSQL | The estimate weighs each struct and delete range (`src/sync-server/src/limits.ts:43`) | mitigated |
| S-5502 | low | availability | sync-server | A state over 1 MiB could never upload, and the client reconnected in a loop | The message limit follows the cap (`src/sync-server/src/server.ts:190`) | mitigated |
| S-5503 | low | denial-of-service | sync-server | A message of up to the cap plus 64 KiB holds memory while it parses | The cap bounds it, and each connection handles one message at a time | accepted |

A malformed update now fails in the weight step and gets refused, as the measure step refused it before.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
