# Changelog (0000075-credential-renewal, 19 Dec 2026)

**Feature:** Credential renewal
**Version:** 0.60.0
**PR:** [#67](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/67)

## What changed

- Voice reads `expiresAt` and fetches fresh TURN credentials at 80 per cent of their remaining lifetime (ADR-0074).
- Voice applies new servers to each live link with `setConfiguration`. New links use them too.
- A failed renewal keeps the old servers and tries again after 30 seconds.
- The relay suite mints 60-second credentials, and CI caps coturn allocations at 30 seconds.

## Why

The north star asks that a long call get fresh credentials before the old ones expire, with no dropped link.

## Deviations

- The design held a call for 100 seconds. coturn keeps a live allocation past expiry, so that spec passed without renewal. The spec now opens a third link after expiry, which fails without renewal.

## Validation results

- In a clean clone, lint, typecheck, and unit tests pass. The full suite passes 348 unit tests and 53 end-to-end tests.
- The long relay spec passed with renewal and failed with renewal off.
- The security review found no issue.

## Skipped phases

None
