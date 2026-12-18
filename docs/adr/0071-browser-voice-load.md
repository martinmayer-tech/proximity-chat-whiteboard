---
title: "ADR 0071: Browser voice load"
summary: "A Playwright spec runs 8 real Chromium pages in one voice group, under the default cap and a cap of 4."
status: "accepted"
component: "canvas-web"
version: "0.58.0"
---
# ADR-0071 - Browser voice load

**Feature:** 0000073-browser-voice-load
**Decided by:** agent
**Date:** 2026-12-18T03:06:59Z

## Context

Real pages in voice have run 4 at a time at most (ADR-0046). The north star limit "Browser load" asks for 6 to 8 real Chromium pages within the link cap.

## Decision

- One spec opens 8 pages, the top of the range, in separate contexts of one Chromium.
- Case one keeps the default cap of 8, so each page links all 7 others: 28 links in all.
- Case two sets a cap of 4, so the cap binds.
- Each case allows 60 seconds for setup, then samples every 2 seconds for 20 seconds. A link must stay connected and its received bytes must grow.
- The spec runs in the default Chromium end-to-end project.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| 6 pages | Lighter on the runner | Leaves the top of the range untested | A first run decides; the assumption names 6 as the fallback |
| One browser process per page | Closer to 8 people | 8 Chromium processes on one runner | Contexts already isolate each page's media and storage |
| A separate CI job | Isolates its load | More setup time than the spec itself | The default project already starts the servers |

## Consequences

**Positive:**
- A regression that drops links in a full group fails a PR.

**Negative:**
- The Chromium end-to-end run takes about 1 minute longer.

**Risks:**
- Setup on a slow runner may need more time.
