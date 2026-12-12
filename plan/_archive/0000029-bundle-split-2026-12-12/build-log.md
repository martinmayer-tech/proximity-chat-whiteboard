---
title: "Build Log - 0000029-bundle-split"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000029-bundle-split

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000029-bundle-split` |
| Pipeline start | `2026-12-12T02:33:05Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T02:33:05Z` |
| End | `2026-12-12T02:35:23Z` |
| Wall clock | `2` |
| Wall clock (s) | `138` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Track: light (build configuration inside canvas-web, no new component and no schema change) (2026-12-12T02:35:19Z)
- Baseline: clean clone passed, 164 passed and 4 skipped, output at /tmp/claude-0/s/515714010846/scratchpad/baseline-29.log (2026-12-12T02:35:19Z)
- Adoption mode: standard iterative (src/ beside plan/_archive/) (2026-12-12T02:35:19Z)
- Version: 0.14.0, next minor 0.15.0 (2026-12-12T02:35:19Z)
- Backlog: 0000012 pulled in (this row). (2026-12-12T02:35:19Z)
- Design confirmed: agent (2026-12-12T02:35:23Z)
- Complete: P0 (2026-12-12T02:35:23Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T02:35:23Z` |
| End | `2026-12-12T02:36:11Z` |
| Wall clock | `0` |
| Wall clock (s) | `48` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator (light run) |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency check: clean (2026-12-12T02:36:11Z)
- Complete: P1 (2026-12-12T02:36:11Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T02:36:11Z` |
| End | `2026-12-12T02:38:30Z` |
| Wall clock | `2` |
| Wall clock (s) | `139` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator (light run) |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: REQ-001 (2026-12-12T02:36:30Z)
- GREEN: REQ-001 (2026-12-12T02:36:51Z)
- Done: REQ-001 (content, inline, none, 2026-12-12T02:36:51Z)
- RED: REQ-002 (2026-12-12T02:36:57Z)
- GREEN: REQ-002 (2026-12-12T02:37:21Z)
- Done: REQ-002 (content, inline, none, 2026-12-12T02:37:21Z)
- Mutation check: a PixiJS chunk group fails REQ-001 AC-3 and REQ-002 AC-2 (2026-12-12T02:37:21Z)
- RED: REQ-003 (2026-12-12T02:37:45Z)
- REQ-003 red: AC-1 fails against the vite.config.ts before the split. The split config was already committed, so the run swapped the old config in for the red run (2026-12-12T02:37:45Z)
- GREEN: REQ-003 (2026-12-12T02:37:46Z)
- Done: REQ-003 (content, inline, none, 2026-12-12T02:37:46Z)
- Tests run: canvas-web unit 59 passed in 17 files. ESLint and the type check passed (2026-12-12T02:38:30Z)
- Tests run: REQ-003 e2e 2 passed against the split build, and AC-1 failed against the unsplit build (2026-12-12T02:38:30Z)
- Complete: P2 (2026-12-12T02:38:30Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T02:38:30Z` |
| End | `2026-12-12T02:40:29Z` |
| Wall clock | `1` |
| Wall clock (s) | `119` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator (light run) |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Clean clone: passed, 171 passed and 4 skipped, output at /tmp/claude-0/s/515714010846/scratchpad/clean-29b.log. A first run without PW_CHROMIUM_PATH failed to start Chromium (2026-12-12T02:40:29Z)
- Complete: P3 (2026-12-12T02:40:29Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T02:40:29Z` |
| End | `2026-12-12T02:44:48Z` |
| Wall clock | `4` |
| Wall clock (s) | `259` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator (light run) |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 4 (2026-12-12T02:40:46Z)
- Complete: P4 (2026-12-12T02:40:46Z)

- P4 closed: 2026-12-12T02:44:48Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `11` |
| Total wall clock (s) | `703` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `4` |
| Phases skipped | `none` |
- CI duration: 27s (run 48920666890, 2026-12-12T02:48:22Z)
- Merged: PR #16 (2026-12-12T02:44:48Z)
