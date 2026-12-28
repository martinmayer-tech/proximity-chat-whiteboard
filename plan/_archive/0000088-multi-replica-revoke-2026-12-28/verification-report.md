---
title: "Verification Report - 0000088-multi-replica-revoke"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000088-multi-replica-revoke

## What ran

- Two sync servers in one process, on one PostgreSQL 16 database, with real sockets and event streams.
- `pg_terminate_backend` on both listeners, then a revoke and a removal written straight to the tables.
- The listener on a stand-in client with a held clock.
- Four faults put into the code on purpose, one at a time.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 revoke | verified | The other server closed the socket and the stream within 1 second. Another token stayed |
| REQ-001 | AC-2 removal | verified | The person and their agent lost that board. Their other board stayed open |
| REQ-001 | AC-3 no change | verified | A wrong owner, a second revoke, and an unknown member sent no notice |
| REQ-002 | AC-1 missed notice | verified | Both closed within 3 seconds of the changes. An outage during the check closed nobody |
| REQ-002 | AC-2 away | verified on a stand-in | The server start goes on after a failed first try. The pauses grow from 250 ms to 5 seconds |
| REQ-002 | AC-3 stop | verified | A stopped server left no listener in PostgreSQL |

## Not tested

- Two servers in separate processes or on separate computers. The notices pass through PostgreSQL in both cases.
- A link that dies without a close. The stand-in covers the ping that finds it.
