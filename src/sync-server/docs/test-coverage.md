---
title: "Test coverage: sync-server"
summary: "Reports the test run and the behaviour the tests cover and leave open."
---
# Test coverage

## Mutation score

`pnpm run mutation` runs Stryker on `src/` (ADR-0082). It fails below the break threshold. `mutation-nightly.yml` runs it each night and after each merge, because a run takes one to two hours. The job stops at 180 minutes. At the old limit of 90 minutes, the last three runs before 2026-12-28 stopped early.

| Measured on 2026-12-20 | Break threshold |
|------------------------|-----------------|
| 66.23% | 66% |

Weak files: `storage.ts` scores 0%, because its tests skip without PostgreSQL. `history.ts` scores 34.85%, `board-events.ts` 54.96%, and `settings.ts` 53.42%. Rows 66 and 70 add tests for them.

## Measured coverage

`pnpm run test` in this package measures V8 coverage of `src/` (ADR-0081). It fails below the floor. ADR-0087 raised the floors to the measured figures.

| Metric | Measured on 2026-12-26 | Floor |
|--------|------------------------|-------|
| Lines | 87.47% | 87% |
| Branches | 84.16% | 84% |
| Functions | 86.86% | 86% |
| Statements | 86.07% | 86% |

Run the tests with `cd src/sync-server && pnpm exec vitest run`. Set `TEST_DATABASE_URL` to an admin PostgreSQL URL to run the storage tests. Without it, they skip.

Result: 35 test files and 106 tests. Without `TEST_DATABASE_URL`, 97 pass. The 4 storage tests in `test-req-001-durable-boards.test.ts`, the 3 PostgreSQL store tests in `test-req-002-token-store.test.ts`, and 2 tests in `test-req-004-token-cap-race.test.ts` skip.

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
| REQ-001 AC-1 | 3 notes survive a server stop with the client still connected |
| REQ-001 AC-2 | Two starts apply migrations `0001` and `0002` once each |
| REQ-001 AC-3 | An unreachable database logs an error, hides the URL, and exits 1 |
| REQ-001 NFR-003 | A 500-note board loads to a new client within 1 s |
| REQ-003 AC-1 | Compose runs `postgres` with volume `pgdata`, no host port, and a healthcheck |
| 0000003 REQ-001 AC-1 | A valid token syncs, and the `connect` line holds `userId` but not the name |
| 0000003 REQ-001 AC-2 | No token, an expired token, a forged token, and a wrong audience each get `unauthorised` |
| 0000003 REQ-001 AC-3 | No issuer and no `AUTH_DISABLED` exits 1 |
| 0000003 REQ-001 NFR-001 | A token check with cached keys adds under 50 ms |
| 0000003 REQ-003 | The realm file holds a public PKCE client and no secrets. Compose runs Keycloak and refuses to start without an admin password |
| 0000004 REQ-002 AC-1 | A spoofed `user` reaches peers as the connection user |
| 0000004 REQ-002 AC-2 | A malformed cursor, a state over 1024 bytes of JSON, and a second client id never reach peers. Each logs `presence-dropped` with no names |
| 0000004 REQ-002 AC-2 | The size cap counts UTF-8 bytes. A state of 700 two-byte characters never reaches peers |
| 0000004 REQ-002 AC-3 | The server relays each cursor move within 100 ms at the 95th percentile |
| Anonymous presence | With `AUTH_DISABLED=true`, each connection gets the name `Anonymous` and its own id |
| Presence on leave | A peer's state disappears for the other clients when the peer disconnects |
| 0000005 REQ-002 AC-3 | A rate cap holds awareness updates to 30 per second, in the stamped presence tests |
| 0000025 REQ-001 | The size check refuses growth past a 20000-byte cap, allows a delete on a full board, and takes under 1 ms per small update |
| 0000025 REQ-002 | A client that grows a board past the cap gets reason `board-too-large`. The board stays within the cap, and the log holds one `refused` line |
| 0000030 REQ-001 | The request rules, signing and checking with the right secret only, expiry, the board scope, and the token kind |
| 0000030 REQ-002 | The memory store and the PostgreSQL store list by owner, revoke once by owner only, and count live tokens |
| 0000030 REQ-003 | The routes issue and list tokens, refuse bad callers and requests with 401, 400, 413, 403, 405, 409, and 503, and revoke for the owner only |
| 0000030 REQ-004 | An agent token edits only its board, a read token can't edit, and a revoke closes the connection within 1 second |
| 0000031 REQ-001 | The route paths, the note request rules, and the rate cap per key |
| 0000031 REQ-002 | An agent adds, lists, changes, and deletes notes, and a person sees each edit within 500 ms. The routes refuse callers out of scope or access, and an edit past the size cap gets 413 |
| 0000031 REQ-003 | The stream sends the notes on open and each change within 500 ms. It refuses bad upgrades and closes on revoke |
| 0000035 REQ-001 | Unknown paths under `/api` get a JSON 404. `/healthz` answers GET and HEAD, and refuses other methods |
| 0000035 REQ-002 | The JSON media type and the bearer scheme pass in any letter case. Other types and schemes still fail |
| 0000035 REQ-003 | Memory boards outlive the request and the last connection, and a restart loses them |
| 0000041 REQ-001 | A frame over 1 KiB closes only its stream with 1009. The server keeps serving, and other streams stay open |
| 0000041 REQ-002 | Text and binary frames close the stream with 1008 `no-messages`. A ping keeps it |
| 0000041 REQ-003 | A token opens 5 streams, the sixth gets 429 `too-many-streams`, and a closed stream frees its slot |
| 0000041 REQ-004 | 80 parallel token issues leave 50 live tokens in the memory store and in PostgreSQL |
| 0000055 REQ-001 | Scattered delete batches with the largest client id never pass the cap. The over-cap batch closes the board, and a shrinking delete still applies |
| 0000055 REQ-002 | A first sync of about 1.5 MiB arrives under the 4 MiB cap. A state past a 100000-byte cap stays out |
| 0000042 REQ-001 | A state of `5` drops for peers, and the sender's next cursor arrives with no close |
| 0000042 REQ-002 | A second connection on another's client id can't change it or clear it |
| 0000042 REQ-003 | An agent token gets no space ticket, and a call offer over the board connection reaches nobody |
| 0000045 REQ-001 | Blank settings use their defaults, and a non-numeric port exits 1 naming `PORT` |
| 0000045 REQ-002 | An issuer with a trailing slash admits tokens in both forms, and a non-HTTP issuer stops startup |
| 0000057 REQ-001 | A store that fails once keeps the board loaded, logs `store failed`, and stores the edit on retry after the person leaves |
| 0000058 REQ-001 | Past 3/4 of a 100000-byte cap, 200 keystrokes cost at most 2 measures. Typing to the cap never passes it, and a delete on the full board passes |
| 0000057 REQ-002 | A stop with a failing store returns the unstored board and exit code 1. A clean stop returns none |
| 0000059 REQ-001 | A key endpoint that answers 500 gives `auth-unavailable` on the WebSocket and 503 on the token routes. An expired token still gives `unauthorised` |
| 0000062 REQ-001 | 20 bodies of 20 KB and 20 of 1,000,000 bytes each get 413, and the keep-alive connection takes the next call |
| 0000062 REQ-002 | `openapi.yaml` names UTF-16 code units on note text, and the server takes 1,000 emoji but refuses 1,001 |
| 0000060 REQ-001 | A write whose body arrives after a revoke gets 401, and the board stays unchanged |
| 0000060 REQ-002 | A person token or agent token with no `exp` claim fails |
| 0000060 REQ-003 | A revoke closes the agent WebSocket with 4401 `token-revoked` within 1 s |
| 0000060 REQ-004 | An uppercase id revokes, and GET or PATCH on the token id path answers 405 |
| 0000059 REQ-002 | A failing token store gives 503 `auth-unavailable` on the note routes and `auth-unavailable` on the WebSocket |

`scripts/board-smoke.ts` writes and reads a note across a restart. The CI compose job runs it.

Not covered:

- Board names at the length limits of 64 and 65 characters.
- Unknown HTTP paths outside `/api`, which get the Hocuspocus welcome text.
- Invalid `PORT` values.
- Shutdown on `SIGINT` or `SIGTERM` in a test. The CI compose restart covers it.
- A crash between stores.
- Two servers that start at once on one database.
- A burst across a rate cap window edge.
- `test/test-req-001-visible-name.test.ts`: hidden characters in token names fail, and visible names in any script pass.
- `test/test-req-001-stream-recheck.test.ts`: a revoke during a stream upgrade closes the stream with 4401, and a live token keeps its stream.
- `test/test-req-001-api-upgrade.test.ts`: an upgrade on the notes path gets 404 JSON, and board sync still upgrades.
- `test/test-req-002-absolute-form.test.ts`: absolute-form note list and health requests route by path.
- `test/test-req-003-no-store-edges.test.ts`: health answers and upgrade refusals carry `no-store`.
- `test/test-req-004-spec-415.test.ts`: the spec lists 415 on note writes, and a text body gets 415.
For 0000033, `test/test-req-001-token-cors.test.ts` holds 3 tests for the preflight, the allow-origin header, and the spec.

For 0000069, `test/test-req-001-board-load.test.ts` runs 20 people on one board. Their 100 notes converge within 5 seconds, and presence shows everyone.

For 0000072, `soak/board-soak.test.ts` runs 60 clients on one board for 180 seconds against PostgreSQL. It checks convergence, server heap growth, a store in each 30-second window, and the stored state. `test/test-req-001-soak-settings.test.ts` holds 6 tests for its settings, checks, and CI step.

For 0000076, the `long-soak` CI job runs the same soak with 100 clients for 600 seconds. `test/test-req-001-long-soak-job.test.ts` checks the job settings.

For 0000088, `test/test-req-001-shared-revoke.test.ts` runs two servers on one PostgreSQL database in 5 tests. `test/test-req-002-revoke-recovery.test.ts` holds 8 tests for the listener on a stand-in client. `test/test-req-002-check-all.test.ts` holds 3 tests for the check of every open connection.

For 0000121, `test/test-req-001-proximity-client.test.ts` holds 29 tests for the token, the deadlines, and the tries of a removal. Its stub fails, stalls, and answers late. `test/test-req-001-space-tickets.test.ts` holds 15 tests for the route, the cap on member changes, and the removal. `test/test-req-001-real-space.test.ts` runs the real proximity service, where a member joins with a ticket and a removal ends it.
