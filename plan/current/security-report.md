# Security Report - Durable stores

**Feature:** 0000057-durable-stores
**Version:** 0.29.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server
**Review Scope:** the diff against `origin/main`

The feature keeps edits through a short database outage and makes a failed stop visible. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-5701 | high | integrity | sync-server | An unload dropped a store that failed in an outage, and the edit was lost | Unstored boards stay loaded and retry every 5 s (`src/sync-server/src/server.ts:218`) | mitigated |
| S-5702 | low | integrity | sync-server | A stop during an outage dropped edits and exited 0 | The stop exits 1 and names the boards (`src/sync-server/src/stop.ts:4`) | mitigated |
| S-5703 | low | availability | sync-server | A long outage holds unstored boards in memory | The 4 MiB cap bounds each board | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
