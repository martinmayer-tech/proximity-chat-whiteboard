# Security Report - Presence ownership

**Feature:** 0000042-presence-ownership
**Version:** 0.23.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server, board-model
**Review Scope:** the diff against `origin/main`

The feature stops one connection from acting under another person's awareness client id. It also keeps agents out of voice. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-4201 | medium | spoofing | sync-server | A second connection could reuse a client id to replace, clear, or sign signals as that person | Drop states and removals for an id another connection holds (`src/sync-server/src/presence.ts:46`) | mitigated |
| S-4202 | medium | access-control | sync-server | A read-only agent token could join voice and receive audio offers | Stamp agent presence with `voice` null (`src/sync-server/src/presence.ts:72`) | mitigated |
| S-4203 | low | denial-of-service | sync-server, board-model | A primitive awareness state threw, closed the sender, and logged a stack trace | `stampPresence` returns `undefined` for a value that isn't a plain object | mitigated |
| S-4204 | low | spoofing | sync-server | Once the holder leaves, another connection may take the freed id | A fresh client id gets the sender's own stamped user, so it can't pose as the old holder | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
