---
title: "Baseline failures - 0000094-voice-listener-visibility"
summary: "Suites that failed on the base commit."
---
# Baseline failures

- `src/sync-server/test/test-req-002-error-log.test.ts` times out on this Mac at `60106ce`, with and without this row. It passes in CI on Linux. The test holds its port on 0.0.0.0. macOS still lets the server bind 127.0.0.1 there, so the child never exits.
