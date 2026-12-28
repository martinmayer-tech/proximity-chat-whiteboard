---
title: "Proximity client test coverage"
summary: "The unit tests, the browser tests, the coverage, and the mutation score of proximity-client."
---
# Test coverage

## Unit tests

`pnpm run test` runs 202 tests with a fake socket and a fake LiveKit room. It measures V8 coverage of `src/` (ADR-0081), and fails below the floor.

| Metric | Measured on 2026-12-28 | Floor |
|--------|------------------------|-------|
| Lines | 99.16% | 95% |
| Branches | 95.63% | 94% |
| Functions | 95.63% | 94% |
| Statements | 97.73% | 95% |

## Mutation score

`pnpm run mutation` runs Stryker on `src/` (ADR-0082). The App CI `mutation` job runs it on each pull request.

| Measured on 2026-12-28 | Break threshold |
|------------------------|-----------------|
| 90.15% | 85% |

## Browser tests

`pnpm run e2e` starts LiveKit, the service, and a sign-in issuer, then opens the sample page on another origin. Chromium runs all 8 tests. With `PW_CROSS=1`, Firefox and WebKit run the 3 tests of the sample page. `LIVEKIT_BIN` names the LiveKit program, which `src/proximity-server/scripts/fetch-livekit.sh` downloads.

Two paths have no browser test: a real microphone, and a return from the back-forward cache in a browser that kept the page.
