---
title: "Verification Report - 0000114-proximity-model"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000114-proximity-model

## What ran

- The unit and mutation tests of the package.
- Every unit and browser test of the whiteboard in a clean clone, with no voice test changed.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 checks | verified | 13 bad points and 16 bad sets of distances each gave `undefined` |
| REQ-001 | AC-2 rules | verified | The board's distances and a small room's gave their own volumes and ranges |
| REQ-001 | AC-3 CI | verified in part | The gate test reads the workflow. The first CI run shows the job itself |
| REQ-002 | AC-1 same voice | verified | 262 unit tests and 54 browser tests passed unchanged |
| REQ-002 | AC-2 images | left to CI | This session has no Docker. The `compose` job builds the image |
