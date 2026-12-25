---
title: "Baseline failures - 0000092-relay-peer-limits"
summary: "Suites that failed on the base commit."
---
# Baseline failures

- `src/sync-server/test/test-req-002-error-log.test.ts` times out on this Mac at `fd74504`, with and without this row. It passes in CI on Linux. macOS lets the server bind 127.0.0.1 on the port that the test holds on 0.0.0.0, so the child never exits.
