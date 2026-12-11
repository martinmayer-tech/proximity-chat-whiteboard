# SLO Definitions - Shared infinite canvas

**Feature:** 0000001-shared-canvas-skeleton
**Version:** 0.1.0

## Service Level Objectives

| SLO ID | Service / Component | SLI (what is measured) | Target | Window | Error Budget |
|--------|-------------------|----------------------|--------|--------|-------------|
| SLO-001 | sync-server | Proportion of note changes that reach a second client within 500 ms | 95% | one end-to-end run of 20 edits | 1 of 20 edits |

## SLI Definitions

| SLI ID | Name | Measurement Method | Data Source | Good Event Definition | Valid Event Definition |
|--------|------|-------------------|-------------|----------------------|----------------------|
| SLI-001 | Sync latency | Playwright edits on page A and polls page B | Playwright timings | Page B shows the change within 500 ms | Each of the 20 edits |

## Error Budget Policy

| Condition | Action |
|-----------|--------|
| p95 over 500 ms in a run | P3 fails the run, and the agent reworks sync |
