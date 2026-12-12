# Security Report - Board size cap

**Feature:** 0000025-board-size-cap
**Version:** 0.11.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server
**Review Scope:** the diff against `origin/main`

The feature adds a size check before each update applies. It changes no stored schema and no package.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-103 | medium | availability | sync-server | A client could grow one stored board without limit | `createSizeCap` refuses growth past 4 MiB (`src/sync-server/src/limits.ts:52`), called from `beforeSync` (`src/sync-server/src/server.ts:101`) | mitigated |
| S-1101 | low | availability | sync-server | Near the cap, each update copies the board to measure it, so a client can spend server CPU | The copy runs only past 3/4 of the cap. A refused client must reconnect, and the 1 MiB message cap bounds each update | accepted |
| S-1102 | low | availability | sync-server | Many boards each up to the cap still fill the disk | Sign-in limits who can open boards. A per-person quota stays out of scope | accepted |

A malformed update that throws in the measure counts as refused (`src/sync-server/src/limits.ts:68`). No endpoint, query, template, file path from user input, or credential appears in the diff.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
