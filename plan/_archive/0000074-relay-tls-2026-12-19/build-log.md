---
title: "Build Log - 0000074-relay-tls"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000074-relay-tls

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000074-relay-tls` |
| Pipeline start | `2026-12-19T05:28:30Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-19T05:28:30Z` |
| End | `2026-12-19T05:30:01Z` |
| Wall clock | `1` |
| Wall clock (s) | `91` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog pickup: no open entries. Track: light (no new component, no schema change). (2026-12-19T05:29:07Z)
- Self-check (light) behaviour: coturn also listens for TURN over TLS on 5349 when a certificate exists. Voice stats report the relay protocol. (2026-12-19T05:29:07Z)
- Self-check (light) acceptance: the relay suite runs again with a turns URL only, and each link reports a tls relay. (2026-12-19T05:29:07Z)
- Self-check (light) version: minor bump. Product 0.59.0, canvas-web 0.39.0. (2026-12-19T05:29:07Z)
- Design confirmed: agent (2026-12-19T05:29:30Z)
- Complete: P0 (2026-12-19T05:30:01Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-19T05:30:01Z` |
| End | `2026-12-19T05:30:14Z` |
| Wall clock | `0` |
| Wall clock (s) | `13` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator (light run) |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-19T05:30:14Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-19T05:30:14Z` |
| End | `2026-12-19T05:40:33Z` |
| Wall clock | `10` |
| Wall clock (s) | `619` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator (light run) |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-19T05:30:38Z)
- GREEN: U1 (2026-12-19T05:31:02Z)
- Done: U1 (content, inline, none, 2026-12-19T05:31:02Z)
- RED: U2 (2026-12-19T05:31:15Z)
- Baseline: 338 unit passed, 9 skipped, 53 e2e passed. Output at /tmp/claude-0/s/515714010846/scratchpad/baseline-74.txt (2026-12-19T05:33:32Z)
- Requirement change: cosmetic: assumption A-001 failed. Chromium drops a self-signed TURN certificate, so the TLS run skips the check (2026-12-19T05:34:01Z)
- GREEN: U2 (2026-12-19T05:34:43Z)
- Done: U2 (content, inline, none, 2026-12-19T05:34:43Z)
- Tests run: REQ-001: test-req-001-relay-protocol 2 passed (2026-12-19T05:34:43Z)
- Tests run: REQ-002: plain and TLS relay runs passed against local coturn. coturn logged 2 TLS allocations, and a run without the flag failed (2026-12-19T05:34:43Z)
- RED: U3 (2026-12-19T05:40:12Z)
- GREEN: U3 (2026-12-19T05:40:13Z)
- Tests run: full suite, 343 unit passed, 9 skipped, 53 e2e passed. (2026-12-19T05:40:16Z)
- Done: U3 (content, inline, none, 2026-12-19T05:40:22Z)
- Complete: P2 (2026-12-19T05:40:33Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-19T05:40:33Z` |
| End | `2026-12-19T05:41:36Z` |
| Wall clock | `1` |
| Wall clock (s) | `63` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator (light run) |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P3 (2026-12-19T05:41:36Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-19T05:41:36Z` |
| End | `2026-12-19T05:49:31Z` |
| Wall clock | `7` |
| Wall clock (s) | `475` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator (light run) |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P4 (2026-12-19T05:41:47Z)

- P4 closed: 2026-12-19T05:49:31Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `21` |
| Total wall clock (s) | `1261` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
- CI duration: 37s (run 50450271474, 2026-12-19T05:49:58Z)
- Merged: PR #66 (2026-12-19T05:49:31Z)
