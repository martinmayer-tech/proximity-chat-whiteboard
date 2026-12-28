---
title: "Verification Report - 0000079-idle-board-unload"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000079-idle-board-unload

## What ran

- A probe of 4 runs of 12 seconds: 12 workers at once made random visits to 8 boards. The store failed 15% of the time, and a reset failed 30% of the time.
- The sync server with people, agent calls, and event streams, on a store that the test controls.
- The board soak with 60 clients for 120 seconds against PostgreSQL.
- Four faults put into the code on purpose, one at a time.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 idle | verified | The board left memory within 1 second after a person, an agent call, and a dropped event stream |
| REQ-001 | AC-2 failed store | verified | The board stayed through the outage, and left once a retry stored it. The note was there on the next visit |
| REQ-001 | AC-3 reset | verified | The board stayed during the reset, and left after a success and after a failure |
| REQ-001 | Soak check | verified | No board stayed loaded once the 60 clients had left |

## The probe

| Measure | Total of 4 runs |
|---------|-----------------|
| Random visits | 10,387 |
| Failed stores | 406 |
| History resets | 71 |
| Boards loaded after the last visit | 0 |

Not tested here: a socket that vanishes without a close. Hocuspocus closes it after its own timeout.
