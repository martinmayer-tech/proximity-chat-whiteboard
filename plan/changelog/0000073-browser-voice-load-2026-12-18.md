# Changelog (0000073-browser-voice-load, 18 Dec 2026)

**Feature:** Browser voice load
**Version:** 0.58.0
**PR:** [#64](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/64). The north-star skill sets the link in its post-merge commit

## What changed

- A Playwright spec runs 8 real Chromium pages in one voice group (ADR-0071).
- Under the default cap, each page holds 7 live links for 20 seconds. With a cap of 4, each page holds 1 to 4 links at both ends.
- The spec runs in its own `chromium-voice-load` project, after the `chromium` project ends.

## Why

Real pages in voice had run 4 at a time at most. The north star limit "Browser load" asks for 6 to 8 real Chromium pages within the link cap.

## Deviations

- The design ran the spec in the default Chromium project. A 2-worker run of 16 pages failed to show a canvas, so the spec moved to its own project.

## Validation results

- In a clean clone, 347 unit and integration tests pass with PostgreSQL, and 53 end-to-end tests pass.
- 28 links stayed connected and received audio for 20 seconds.
- The security review found no issue.

## Skipped phases

None
