---
title: "Verification Report - 0000089-owner-edit-rate-cap"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000089-owner-edit-rate-cap

## What ran

- The sync server over HTTP and WebSocket, with real agent tokens and the clock held still.
- A flood on a real clock: 20 tokens of one person edited a 3 MiB board for 5 seconds. Another person edited a small board meanwhile.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 shared calls | verified | Of 80 calls from 4 tokens, 60 passed and 20 got 429 |
| REQ-001 | AC-2 shared bytes | verified | Of 9 parallel edits on a 3 MiB board, 3 landed and 6 got 429. The board held 3 new notes |
| REQ-001 | AC-3 other people | verified | Another owner's edit landed after both limits were spent |

## The flood

| Measure | Before | After |
|---------|--------|-------|
| Edits that landed for the flood | 116 | 15 |
| Median wait of the other person | 829 ms | 3 ms |
| Longest wait of the other person | 2,366 ms | 233 ms |

The longest wait after the change comes from the 3 copies that the budget allows in a row.
