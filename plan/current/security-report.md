# Security Report - Voice link recovery

**Feature:** 0000036-voice-link-recovery
**Version:** 0.24.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature releases a cancelled microphone and makes voice recover on its own. No schema, API, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-3601 | medium | privacy | canvas-web | A leave during the microphone wait left the microphone on with no voice shown | A join whose attempt ended stops its new tracks (`src/canvas-web/src/voice.ts:215`) | mitigated |
| S-3602 | low | availability | canvas-web | 8 new links sent more signals than the relay cap, and the relay dropped candidates | A token bucket keeps each page at 50 a second or fewer (`src/canvas-web/src/voice.ts:371`) | mitigated |
| S-3603 | low | denial-of-service | canvas-web | A peer that keeps sending fresh offers makes the page rebuild its link each time | The relay cap bounds the offers, and each rebuild costs one peer connection | accepted |

A rebuilt link uses the same set-up path and the same relay checks as a first link.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
