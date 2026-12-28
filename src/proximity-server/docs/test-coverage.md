---
title: "Proximity server test coverage"
summary: "The unit tests, the coverage, the mutation score, and the LiveKit check of proximity-server."
---
# Test coverage

## Unit tests

`pnpm run test` runs 313 tests on real HTTP and WebSocket servers, with a stand-in for LiveKit's room API. It measures V8 coverage of `src/` (ADR-0081), and fails below the floor.

| Metric | Measured on 2026-12-28 | Floor |
|--------|------------------------|-------|
| Lines | 98.08% | 95% |
| Branches | 97.07% | 94% |
| Functions | 98.14% | 94% |
| Statements | 97.80% | 95% |

The tests run `main.ts` as its own process, so its lines count as uncovered.

## Mutation score

`pnpm run mutation` runs Stryker on `src/` (ADR-0082). The App CI `mutation` job runs it on each pull request.

| Files | Measured on 2026-12-28 | Break threshold |
|-------|------------------------|-----------------|
| `audio.ts`, `spaces.ts`, and `sweep.ts` | 94.29%, 91.49%, and 94.29% | 85% |
| `budget.ts` and `messages.ts` | 96.35% | 85% |
| `voice.ts` | 95.06% | 85% |

CI measures the score of all files together.

## Memory

A script filled 900 spaces with 180,000 messages of 500 emoji, from the real frame parser and spaces. In a container limit of 256 MB, the process stayed at 165 MB. The idle service takes 20 MB more than that script. On a host with free memory, Node cleans up later, and the script reached 216 MB.

## LiveKit check

`pnpm run livekit-check` runs 15 tests in Chromium against a real LiveKit server with the shipped `deploy/livekit/livekit.yaml`. Six of them run the whole built service: a voice between two people, quick toggles, a removal, too many tracks, and two outages. `LIVEKIT_BIN` names the LiveKit program, which `scripts/fetch-livekit.sh` downloads.

No test uses a real slow network. The slow-reader tests set the unread bytes by hand.
