---
title: "ADR 0070: Board soak test"
summary: "A soak suite runs 60 clients on one board for 3 minutes against PostgreSQL, and checks heap and store cadence."
status: "accepted"
component: "sync-server"
version: "0.57.0"
---
# ADR-0070 - Board soak test

**Feature:** 0000072-board-soak-test
**Decided by:** agent
**Date:** 2026-12-18T02:39:55Z

## Context

The board load check runs 20 clients for seconds (ADR-0067). The north star limit "Soak" asks for 50 to 100 clients for several minutes, with steady memory and stores.

## Decision

- A soak suite under `src/sync-server/soak/` runs with its own Vitest config, so `pnpm run test` stays fast.
- It runs 60 clients for 180 seconds by default. `SOAK_CLIENTS` and `SOAK_SECONDS` change both.
- It needs PostgreSQL from `TEST_DATABASE_URL` and skips without it.
- The server runs in the test process. A child process runs the clients. The suite samples the server's `heapUsed` after a forced collection every 15 seconds.
- Allowed heap growth from the 60-second sample to the end is 25% or 32 MiB, whichever is larger.
- A wrapper store counts each store, its time, and each failure. Every 30-second window needs a store.
- CI runs the soak as a step in the `unit` job, which already runs PostgreSQL.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Run the server and clients in one process | Simplest harness | Each of 60 client documents keeps a struct per overwritten edit. A first run grew 1 MiB per second, almost all client-side | It hides the server's share |
| Run the server as a child process and read its memory | Separates server memory from clients | RSS is noisy, and a heap read needs an inspector | Moving the clients out gives the same split with a plain heap read |
| A nightly workflow | Keeps PR CI short | A regression lands before anyone sees it | 4 minutes per PR is affordable |
| 100 clients by default | Matches the top of the range | One runner may become the limit, not the server | 60 sits inside the range with margin |

## Consequences

**Positive:**
- A leak or a stalled store fails a PR.

**Negative:**
- The `unit` job takes about 4 minutes longer.

**Risks:**
- Heap samples vary, so the threshold may need tuning.
