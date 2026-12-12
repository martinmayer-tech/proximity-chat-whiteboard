# Security Report - Event stream guards

**Feature:** 0000041-event-stream-guards
**Version:** 0.21.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server
**Review Scope:** the diff against `origin/main`

The feature closes a denial of service on the agent event stream and bounds agent resources. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-4101 | high | denial-of-service | sync-server | One frame over 1 KiB on an event stream stopped the whole server process | An `error` listener keeps the error in the stream (`src/sync-server/src/board-events.ts:75`) | mitigated |
| S-4102 | medium | denial-of-service | sync-server | One token held any number of streams, and each change went out once per stream | A cap of 5 streams per token (`src/sync-server/src/board-events.ts:118`) | mitigated |
| S-4103 | medium | integrity | sync-server | Parallel issues passed the cap of 50 live tokens on PostgreSQL | An owner lock around the count and insert (`src/sync-server/src/storage.ts:60`) | mitigated |
| S-4104 | low | denial-of-service | sync-server | Small frames kept a stream busy | Any data frame closes the stream with 1008 (`src/sync-server/src/board-events.ts:79`) | mitigated |

The lock key comes from the owner id through a query parameter. No input reaches SQL text.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
