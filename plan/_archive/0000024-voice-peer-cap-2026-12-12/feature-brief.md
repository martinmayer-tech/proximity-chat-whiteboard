---
title: "Feature Brief - 0000024-voice-peer-cap"
summary: "Each browser links to at most 8 voice peers, chosen by a rule both ends agree on."
---
# Feature Brief - Voice peer cap

## Business Goal

The next goal in the north star asks that a crowd in one place can't overload a browser with voice links. Today each browser links to every voice peer within range. A cap bounds the CPU and upload cost per browser.

## Features

- US-001: As a person in a crowd, I want my browser to link to a bounded number of voices, so that it stays usable.
- US-002: As a person in a group, I want the nearest voices kept, so that I still hear the people around me.

## Target Architecture

### Components

`canvas-web` only. `range.ts` gains the cap rule as a pure function. `VoiceMesh` uses it to open and close links, and to accept offers.

### Data Ownership

No change. Presence stays with `sync-server`. `canvas-web` owns its link state in memory.

### Integration Points

None new. The rule reads the voice positions that awareness already carries.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A cap of 8 links per browser.
- A mutual nearest rule: a pair links only when each is among the other's 8 nearest, by distance and then client id.
- The answerer applies the same rule to an offer.
- A test hook that lowers the cap for the end-to-end test.

### Out of Scope

- A visible marker for voices left out by the cap.
- A cap that changes with the device's power.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A browser holds at most 8 voice links in any crowd.
- Both ends agree on every pair, so no link stays half open.
- The rule runs in under 1 ms for 50 voice peers.

## Scenario Paths

- Happy path: a group of up to 9 people links fully, as before.
- Crowd path: 20 people gather in one place, and each browser holds at most 8 links to near peers.

## Acceptance Criteria

1. In a crowd larger than the cap, each client has at most the cap of links.
2. For any two clients, each lists the other or neither does.
3. Under the cap, the links equal the range rule of ADR-0011.
4. In browsers with the cap set to 2, four people near each other hold at most 2 links each, with every link at both ends.
