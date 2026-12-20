# Changelog (0000085-voice-signalling-hardening, 20 DEC 2026)

**Feature:** Voice signalling hardening
**Version:** 0.68.0
**PR:** [#77](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/77). The north-star skill sets the link in its post-merge commit

## What changed

- The page applies an answer only while its link waits in `have-local-offer`.
- A link queues at most 64 candidates before its remote description.
- Each peer may cause 3 link rebuilds in 60 s, through failures or fresh offers. A timer syncs again when the window passes.
- The `canvas-web` mutation floor rose to 63.

## Why

The seventh goal asks for security throughout (ADR-0080). One peer could drive unbounded work on each page in range (ADR-0085).

## Deviations

- The security review found that fresh offers bypassed the rebuild budget. They now spend it too.
- Budget entries now drop once a peer has no recent rebuild.
- The fake peer connection gained `signalingState` and a record of applied candidates.

## Validation results

- A clean clone passed 482 unit tests, 53 e2e tests, and `pnpm audit`.
- `canvas-web` mutation score: 63.44%.

## Skipped phases

None
