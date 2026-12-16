# Security Report - TURN relay

**Feature:** 0000067-turn-relay
**Version:** 0.53.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature adds a relay-only voice policy and path type to `canvas-web`, a coturn Compose profile, and a relay CI suite. No server or storage changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-6701 | medium | access | deploy | Page users can read the static TURN password and use the relay | The Compose comment limits it to test and private hosts. Backlog 0000070 tracks short-lived credentials | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
