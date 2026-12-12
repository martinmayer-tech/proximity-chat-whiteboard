---
title: "Verification Report - 0000035-api-edge-fixes"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000035-api-edge-fixes

## What ran

- Vitest for `sync-server` against a real server in memory mode, with real Hocuspocus clients.
- Vitest for `agent-mcp` against `readConfig`.
- The pass 1 server probe and config probe from the scratchpad, rerun against the fix.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 unknown API paths | Integration run | verified | `test-req-001-api-fallback.test.ts:12` passes |
| REQ-001 | AC-2 health methods | Integration run | verified | `test-req-001-api-fallback.test.ts:32` passes |
| REQ-001 | AC-3 query string | Integration run | verified | `test-req-001-api-fallback.test.ts:43` passes |
| REQ-002 | AC-1 media type case | Integration run | verified | `test-req-002-header-case.test.ts:20` passes |
| REQ-002 | AC-2 scheme case | Integration run | verified | `test-req-002-header-case.test.ts:30` passes |
| REQ-002 | AC-3 other values refused | Integration run | verified | `test-req-002-header-case.test.ts:38` passes |
| REQ-003 | AC-1 agent note kept | Integration run | verified | `test-req-003-memory-boards.test.ts:62` passes |
| REQ-003 | AC-2 board outlives connection | Integration run | verified | `test-req-003-memory-boards.test.ts:70` passes |
| REQ-003 | AC-3 restart loses boards | Integration run | verified | `test-req-003-memory-boards.test.ts:85` passes |
| REQ-004 | AC-1 query and fragment | Unit run | verified | `test-req-004-mcp-url-rules.test.ts:18` passes |
| REQ-004 | AC-2 credentials | Unit run | verified | `test-req-004-mcp-url-rules.test.ts:24` passes |
| REQ-004 | AC-3 path prefix | Unit run | verified | `test-req-004-mcp-url-rules.test.ts:33` passes |
