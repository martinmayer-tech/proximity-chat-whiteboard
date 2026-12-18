# Changelog (0000070-short-lived-turn-credentials, 18 Dec 2026)

**Feature:** Short-lived TURN credentials
**Version:** 0.56.0
**PR:** [#62](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/62). The north-star skill sets the link in its post-merge commit

## What changed

- `sync-server` serves `GET /api/v1/turn-credentials`. It mints coturn `use-auth-secret` credentials that expire after `TURN_TTL_SECONDS` (ADR-0069).
- The page fetches credentials on each voice join and keeps `VITE_ICE_SERVERS` on any failure.
- Compose and CI run coturn on `TURN_SECRET`. `TURN_PASSWORD` is gone.

## Why

The page build held a static TURN password that anyone could reuse. The north star limit "Relay security" asks for short-lived credentials.

## Deviations

- The baseline needed `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium` on this host. Two runs without it failed on browser start.

## Validation results

- 382 tests pass in a clean clone: 331 unit and integration with 9 skipped, and 51 end-to-end.
- A relay-only call connects through local coturn with minted credentials. coturn with another secret refuses it.
- The security review found no open critical or high issue.

## Skipped phases

None
