# Changelog (0000094-voice-listener-visibility, 25 Dec 2026)

**Feature:** Voice listener visibility
**Version:** 0.75.0
**PR:** [#100](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/100)

## What changed

- The voice bar lists each other person in voice, in or out of voice itself.
- A muted person reads `(muted)`, and a person with no cursor reads `(off board)`.
- Presence names lose control, format, surrogate, and separator characters before the length cap.

## Why

The 2026-12-25 security scan found that a peer could listen with no cursor and no list entry. Names could also hide or reorder their letters (ADR-0088, ADR-0091).

## Deviations

- The browser test ran in CI only, because another project held the local test ports.
- CI timed out `test-req-001-measure-rarely` twice under load. Its fill loop now takes 500-character steps with a 20-second timeout.
- PR 94 landed first, so the agent brought `main` in on 2026-12-26 and moved the version from 0.73.0 to 0.75.0.
- The run stood still from 2026-12-25 to 2026-12-26, so its P3 time spans both days.

## Validation results

- A listener page in Chromium listed the speaker by name, then as muted.

## Skipped phases

None
