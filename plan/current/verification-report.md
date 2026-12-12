---
title: "Verification Report - 0000043-note-text-schema"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000043-note-text-schema

## What ran

- Vitest for `board-model` on real Yjs replicas.
- The pass 2 model probe and both fuzz probes, rerun against the fix.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 set beside an embed | Unit run | verified | `test-req-001-embed-repair.test.ts:17` passes |
| REQ-001 | AC-2 commit beside an embed | Unit run | verified | `test-req-001-embed-repair.test.ts:26` passes |
| REQ-001 | AC-3 replicas agree | Unit run | verified | `test-req-001-embed-repair.test.ts:35` passes |
| REQ-002 | AC-1 markup type out of the list | Unit run | verified | `test-req-002-exact-text-type.test.ts:18` passes |
| REQ-002 | AC-2 edits fail | Unit run | verified | `test-req-002-exact-text-type.test.ts:22` passes |
| REQ-003 | AC-1 create | Unit run | verified | `test-req-003-well-formed-text.test.ts:13` passes |
| REQ-003 | AC-2 set | Unit run | verified | `test-req-003-well-formed-text.test.ts:22` passes |
| REQ-003 | AC-3 commit | Unit run | verified | `test-req-003-well-formed-text.test.ts:33` passes |
