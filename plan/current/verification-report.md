---
title: "Verification Report - 0000044-mcp-client-hardening"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000044-mcp-client-hardening

## What ran

- Vitest for `agent-mcp`: the client against local HTTP servers, and the real process over stdio.
- The pass 2 stdio probe, rerun against the fix.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 redirect | Unit run | verified | `test-req-001-no-redirects.test.ts:13` passes. The target server got no request |
| REQ-002 | AC-1 slow body | Unit run | verified | `test-req-002-body-errors.test.ts:22` passes |
| REQ-002 | AC-2 wrong list shape | Unit run | verified | `test-req-002-body-errors.test.ts:32` passes |
| REQ-002 | AC-3 wrong note shape | Unit run | verified | `test-req-002-body-errors.test.ts:38` passes |
| REQ-003 | AC-1 reply before exit | Integration run | verified | `test-req-003-reply-before-exit.test.ts:18` passes on the real process |
