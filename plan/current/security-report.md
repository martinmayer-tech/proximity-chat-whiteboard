# Security Report - Editor input fixes

**Feature:** 0000046-editor-input-fixes
**Version:** 0.28.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature narrows sign-out to a bad token and fixes two editor key faults. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-4601 | low | availability | canvas-web | A refused origin or board name signed the person out | Only `unauthorised` signs out (`src/canvas-web/src/notices.ts:10`) | mitigated |
| S-4602 | low | authentication | canvas-web | A narrower sign-out could keep a bad token in use | A bad token still gets `unauthorised` and signs out (`src/canvas-web/src/sync.ts:43`) | accepted |
| S-4603 | low | integrity | canvas-web | A composing Enter committed half-built words | Editor keys wait for the composition (`src/canvas-web/src/board-view.ts:306`) | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
