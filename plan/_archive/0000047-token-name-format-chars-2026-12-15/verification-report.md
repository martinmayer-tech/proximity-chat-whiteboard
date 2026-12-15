---
title: "Verification Report - 0000047-token-name-format-chars"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000047-token-name-format-chars

## What ran

- Vitest for every component.
- The full end-to-end suite.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 hidden characters | Unit run | verified | `test-req-001-visible-name.test.ts:9` passes |
| REQ-001 | AC-2 visible names | Unit run | verified | `test-req-001-visible-name.test.ts:15` passes |
