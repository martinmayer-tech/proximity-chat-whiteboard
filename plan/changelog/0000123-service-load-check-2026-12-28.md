# Changelog (0000123-service-load-check, 28 Dec 2026)

**Feature:** Service load check
**Version:** 0.87.0
**PR:** [#114](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/114)

## What changed

- `pnpm run load-check` puts 20 people in one space for 60 seconds. It checks what each one hears, and what the servers use.
- `src/proximity-server/docs/sizing.md` says what 20 people cost, and which server carries them.
- Speech now takes about half the traffic. A listener with 19 voices gets 1.18 Mbit/s, where it was 2.09.
- Kept messages have a memory limit of 8 MiB for the whole service, shared equally between the apps. The oldest messages of empty spaces go first.
- A page takes one voice per person, and the service ends the voice of anyone who publishes more than two tracks.
- CI gets its base images from a second registry first, since the first one refused downloads four times in one day.

## Why

The next deployment may serve a company of 20 people (ADR-0105). A security review found the two problems with memory and tracks.

## Before you upgrade

Nothing to do. A busy app can lose old messages before their 24 hours end, once its share of the 8 MiB is full. That is about 11,000 short messages for one app.

## Deviations

- The plan had one set of limits. On a CI machine, the browsers of 20 people use every core, so five numbers that they measure have a wider limit there. The servers' limits stay the same.
- The first voice has the planned limit of 3 seconds. All 19 voices have 5 seconds.
- The `shared-server` job compared Keycloak's lists by their order in one case, and failed once on an unchanged realm. It now ignores the order in every case.
- The bit rate of speech was not in the plan. The check showed that LiveKit's default suits music.

## Validation results

- 1,454 unit tests and 59 browser tests passed in a clean clone, and 466 `sync-server` tests with PostgreSQL 16.
- The load check passed there and in CI. LiveKit used 0.27 cores and 237 MB, and lost no packet.
- The memory attack from the review reached 1,454 MB before, and 216 MB at most after.
- The security review of the whole service found two problems. Both have a fix with tests.

## Skipped phases

None
