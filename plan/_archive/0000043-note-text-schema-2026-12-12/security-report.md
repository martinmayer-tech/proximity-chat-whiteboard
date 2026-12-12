# Security Report - Note text schema

**Feature:** 0000043-note-text-schema
**Version:** 0.25.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** board-model
**Review Scope:** the diff against `origin/main`

The feature stops another client from corrupting a person's later edits through odd text content. No schema, API, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-4301 | medium | integrity | board-model | An embed from another client shifted every later edit by one place | A text with an embed takes a whole replace (`src/board-model/src/notes.ts:291`) | mitigated |
| S-4302 | low | integrity | board-model | A `Y.XmlText` note showed its markup as text | Readers accept only an exact `Y.Text` (`src/board-model/src/notes.ts:96`) | mitigated |
| S-4303 | low | integrity | board-model | A lone surrogate read differently on each replica | Writers store U+FFFD in its place (`src/board-model/src/notes.ts:81`) | mitigated |
| S-4304 | low | integrity | board-model | A client that keeps adding embeds forces whole replaces, which can drop a concurrent edit | Each replace still stores the editor's exact text | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
