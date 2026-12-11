---
title: "Test coverage: sync-server"
summary: "Reports the test run and the behaviour the tests cover and leave open."
---
# Test coverage

Run the tests with `cd src/sync-server && pnpm exec vitest run`.

Result: 3 test files and 11 tests. All 11 pass.

| Test | Covers |
|------|--------|
| AC-1 | Two clients on `board:alpha` share a note within 500 ms |
| AC-2 | `board:alpha` and `board:beta` stay apart |
| AC-3 | The name `secrets` is refused and logs `refused` |
| Name cut | A refused name longer than 70 characters logs 70 characters |
| Health | `GET /healthz` returns 200 and `ok` |
| Logs | `connect` and `disconnect` each log one line |
| NFR-002 | Ten clients on one board converge on the same notes |
| Error log | A taken port logs one JSON error line and exits non-zero |
| Origin | A browser origin outside the allowlist is refused. An allowed origin and a missing origin sync |

Not covered:

- Board names at the length limits of 64 and 65 characters.
- Unknown HTTP paths and methods.
- Invalid `PORT` values.
- Shutdown on `SIGINT` or `SIGTERM`.
