---
title: "Proximity server test coverage"
summary: "The unit tests, the coverage, the mutation score, and the LiveKit check of proximity-server."
---
# Test coverage

## Unit tests

`pnpm run test` runs 289 tests on real HTTP and WebSocket servers, with a stand-in for LiveKit's room API. It measures V8 coverage of `src/` (ADR-0081), and fails below the floor.

| Metric | Measured on 2026-12-28 | Floor |
|--------|------------------------|-------|
| Lines | 97.84% | 95% |
| Branches | 97.17% | 94% |
| Functions | 97.93% | 94% |
| Statements | 97.62% | 95% |

The tests run `main.ts` as its own process, so its lines count as uncovered.

## Mutation score

`pnpm run mutation` runs Stryker on `src/` (ADR-0082). The App CI `mutation` job runs it on each pull request.

| Files | Measured on 2026-12-28 | Break threshold |
|-------|------------------------|-----------------|
| `audio.ts`, `live.ts`, `spaces.ts`, `sweep.ts`, and `voice.ts` | 87.85% | 85% |
| `sweep.ts` and `voice.ts`, after more tests | 94.44% | 85% |

CI measures the score of all files together.

## LiveKit check

`pnpm run livekit-check` runs 14 tests in Chromium against a real LiveKit server with the shipped `deploy/livekit/livekit.yaml`. Five of them run the whole built service: a voice between two people, quick toggles, a removal, and two outages. `LIVEKIT_BIN` names the LiveKit program, which `scripts/fetch-livekit.sh` downloads.

No test uses a real slow network. The slow-reader tests set the unread bytes by hand.
