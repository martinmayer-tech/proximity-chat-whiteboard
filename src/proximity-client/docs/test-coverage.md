---
title: "Proximity client test coverage"
summary: "The unit tests, the browser tests, the coverage, and the mutation score of proximity-client."
---
# Test coverage

## Unit tests

`pnpm run test` runs 249 tests, most with a fake socket and a fake LiveKit room. Five build the package file, and four compare the guide with the OpenAPI file. It measures V8 coverage of `src/` (ADR-0081), and fails below the floor.

| Metric | Measured on 2026-12-28 | Floor |
|--------|------------------------|-------|
| Lines | 99.17% | 95% |
| Branches | 95.72% | 94% |
| Functions | 95.67% | 94% |
| Statements | 97.75% | 95% |

## Mutation score

`pnpm run mutation` runs Stryker on `src/` (ADR-0082). The App CI `mutation` job runs it on each pull request.

| Measured on 2026-12-28 | Break threshold |
|------------------------|-----------------|
| 90.15%, and 88.44% for `voice.ts` after the track limit | 85% |

## Package check

`pnpm run package-check` installs the package file with npm in a new app outside the workspace. Its 4 tests check the installed files, the types under two strict settings, and the built page. That page loads no LiveKit code before a voice join. The check takes about 10 seconds and needs the npm registry. The `proximity` job of App CI runs it.

## Browser tests

`pnpm run e2e` starts LiveKit, the service, and a sign-in issuer, then opens the sample page on another origin. Chromium runs all 8 tests. With `PW_CROSS=1`, Firefox and WebKit run the 3 tests of the sample page. `LIVEKIT_BIN` names the LiveKit program, which `src/proximity-server/scripts/fetch-livekit.sh` downloads.

Two paths have no browser test: a real microphone, and a return from the back-forward cache in a browser that kept the page.
