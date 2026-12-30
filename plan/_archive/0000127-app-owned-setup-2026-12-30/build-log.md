---
title: "Build Log - 0000127-app-owned-setup"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000127-app-owned-setup

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000127-app-owned-setup` |
| Pipeline start | `2026-12-30T12:28:02Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-30T12:28:02Z` |
| End | `2026-12-30T12:28:27Z` |
| Wall clock | `0` |
| Wall clock (s) | `25` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-check: the human asked for the documents and for the setup to live in the app's repository [source: agent] (2026-12-30T12:28:26Z)
- Self-check: patch version, because no code changes [source: agent] (2026-12-30T12:28:27Z)
- Scope Lock (happy path): an operator reads one page, then installs with the app's own files [source: agent] (2026-12-30T12:28:27Z)
- Scope Lock (first-run path): a new server gets both realm changes from the realm file [source: agent] (2026-12-30T12:28:27Z)
- Scope Lock (cross-session continuity): the guides stay in Git, and no state exists [source: agent] (2026-12-30T12:28:27Z)
- Scope Lock (error path): an app with no script uses setup-keycloak.sh [source: agent] (2026-12-30T12:28:27Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-30T12:28:27Z)
- Design confirmed: agent (2026-12-30T12:28:27Z)
- Complete: P0 (2026-12-30T12:28:27Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-30T12:28:27Z` |
| End | `2026-12-30T12:29:28Z` |
| Wall clock | `1` |
| Wall clock (s) | `61` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-30T12:30:41Z)
- Note: the log first gave 2026-12-30T12:29:28Z for that line. The prose check blocked the commit then, so the time above is the Git time of commit 9b4ced1, which holds the P1 files. U1 ran in between.

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-30T12:29:28Z` |
| End | `2026-12-30T12:39:25Z` |
| Wall clock | `9` |
| Wall clock (s) | `597` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-30T12:29:29Z)
- GREEN: U1 (2026-12-30T12:30:05Z)
- Done: U1 (content, inline, none, 2026-12-30T12:30:05Z)
- Note: the clean clone ran before P3, so the P3 time is only the time to write the evidence (2026-12-30T12:39:25Z)
- Complete: P2 (2026-12-30T12:39:25Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-30T12:39:25Z` |
| End | `2026-12-30T12:39:26Z` |
| Wall clock | `0` |
| Wall clock (s) | `1` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P3 (2026-12-30T12:39:26Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-30T12:39:26Z` |
| End | `2026-12-30T13:16:30Z` |
| Wall clock | `37` |
| Wall clock (s) | `2224` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1 (2026-12-30T12:39:26Z)
- Complete: P4 (2026-12-30T12:39:26Z)

- P4 closed: 2026-12-30T13:16:30Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `48` |
| Total wall clock (s) | `2908` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
- CI duration: 32s (run 52754881662, 2026-12-30T13:16:55Z)
- Merged: PR #120 (2026-12-30T13:16:30Z)
