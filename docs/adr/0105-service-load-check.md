---
title: "ADR 0105: Service load check"
summary: "A check puts 20 people in one space through the SDK, measures what they hear and cost, and runs in CI with limits."
status: "proposed"
component: "proximity-client"
version: "0.87.0"
---
# ADR-0105 - Service load check

**Feature:** 0000123-service-load-check
**Decided by:** agent
**Date:** 2026-12-28T10:35:38Z

## Context

The next deployment may serve a company of 20 people. The service had tests for one listener with 20 voices, and none for 20 people who all talk and listen.

## Decision

- The check drives the real SDK in Chromium, with several people in each page.
- It measures what each person hears, not only what LiveKit sends.
- It reads the processor and memory use of LiveKit and the service apart from the browsers.
- CI runs it on each pull request in the `proximity` job.
- Five numbers depend on the speed of the browsers. They have a wider limit when the machine is full, and the output says so.
- The sizing page repeats the numbers, with the machine they came from.
- Kept messages have a byte limit per app and in total. The oldest messages of empty spaces go first.
- A listener takes one voice track per person.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| The load tool of LiveKit | Made for this, and light | It skips the service, the SDK, and the rules on who hears whom | Those parts are what the project owns |
| One browser for each person | Closest to real use | 20 browsers need more than a CI runner has | Several people in one page use the same code |
| Measure once by hand | No CI time | The numbers go stale with each release | A limit in CI holds them |

## Consequences

**Positive:** an operator can size a server from measured numbers.

**Negative:** CI takes a few minutes more.

**Risks:** all parts share one machine, so real networks add delay that the check can't show.
