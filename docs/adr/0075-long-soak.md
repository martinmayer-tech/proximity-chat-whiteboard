---
title: "ADR 0075: Long soak"
summary: "A long-soak CI job runs the board soak at 100 clients for 600 seconds against PostgreSQL."
status: "accepted"
component: "sync-server"
version: "0.61.0"
---
# ADR-0075 - Long soak

**Feature:** 0000076-long-soak
**Decided by:** agent
**Date:** 2026-12-19T06:16:00Z

## Context

The board soak runs 60 clients for 3 minutes in the unit job (ADR-0070). The north star asks for 100 clients for longer than 3 minutes.

## Decision

- A `long-soak` job in App CI runs the soak at 100 clients for 600 seconds, with its own PostgreSQL 16 service.
- The job runs on each PR and on main, beside the other jobs, with a 20-minute limit.
- The short soak stays in the unit job.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A nightly schedule only | No PR wait | A leak lands before anyone sees it | The merge gate needs the result |
| Lengthen the unit job soak | One job | The unit job takes 13 minutes | Separate jobs run in parallel |
| 1800 seconds | Finds slower leaks | 30 minutes per PR | 600 seconds meets the north star |

## Consequences

**Positive:**
- Each merge proves 10 minutes at full load.

**Negative:**
- CI takes about 12 minutes in total.

**Risks:**
- A busy runner may slow stores. The window check catches a stall.
