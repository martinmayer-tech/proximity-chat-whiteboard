---
title: "ADR 0025: Bug hunt fix rows"
summary: "The human asked for a bug hunt. The agent groups the confirmed bugs into three fix rows and files the rest as backlog entries."
status: "accepted"
component: "-"
version: "0.18.0"
---
# ADR-0025 - Bug hunt fix rows

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-12T09:00:37Z

## Context

On 2026-12-12 the human asked the agent to test everything, explore edge cases, and loop until no bug remains. The first pass ran probes against real servers, Yjs documents, and fakes of the browser APIs.

## Decision

- The north star goes back to `active` while the fix rows run. Its goal text stays as the human wrote it.
- Three rows fix the confirmed bugs, one row per area:
  1. 0000034 note text integrity: `setNoteText` splits surrogate pairs, and the note editor writes stale text over other people's edits.
  2. 0000035 API edge fixes: unknown API paths answer 200, header names follow case, memory mode drops REST edits, and `agent-mcp` takes unusable URLs.
  3. 0000036 voice link recovery: a cancelled join leaves the mic on, a failed link never recovers, and an offer rejection goes unhandled.
- Findings from code reading only, or of low impact, go to the backlog: 0000037 to 0000040.
- The hunt loop stops when a pass finds no new confirmed bug, or after 3 passes.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One row for every bug | One run | Mixes three components and many risks in one PR | Smaller PRs keep each review and rollback clear |
| One row per bug | Smallest PRs | Ten runs, each with a full clean clone | Bugs in one area share tests and files |
| Fix the plausible findings too | Fewer open items | No probe shows them yet | Each needs a reproduction first |

## Consequences

**Positive:**
- Each fix ships with a test that failed before it.

**Negative:**
- Four plausible findings wait in the backlog.

**Risks:**
- A later pass can find more bugs. The pass cap bounds the loop.
