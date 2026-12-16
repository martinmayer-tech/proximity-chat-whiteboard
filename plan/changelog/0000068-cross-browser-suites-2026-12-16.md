# Changelog (0000068-cross-browser-suites, 16 Dec 2026)

**Feature:** Cross-browser suites
**Version:** 0.54.0
**PR:** pending. The north-star skill sets the link in its post-merge commit

## What changed

- `PW_CROSS=1` adds Firefox and WebKit projects to the main and sign-in configs (ADR-0066).
- A `cross-browser` CI job runs the voice and sign-in specs in both engines.

## Why

Tests covered Chromium only, so Firefox and Safari faults went unseen (ADR-0064).

## Deviations

- Firefox and WebKit ran in CI only, since this container can't download those browsers.

## Validation results

- 382 tests pass in a clean clone with PostgreSQL, Keycloak, and coturn. They include 51 end-to-end, 6 sign-in, and 1 relay test.
- Both configs carry Firefox and WebKit projects.
- The security review found no open critical or high issue.

## Skipped phases

None
