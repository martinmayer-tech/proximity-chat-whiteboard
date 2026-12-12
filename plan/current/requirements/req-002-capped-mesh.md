---
title: "Requirement: REQ-002 - Capped mesh"
summary: "The voice mesh opens, closes, and answers links by the cap rule."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-002 - Capped mesh

**Feature:** 0000024-voice-peer-cap
**Source:** US-001
**Priority:** must-have

## User Story

As a person in a crowd, I want my browser to link to a bounded number of voices, so that it stays usable.

## Functional Requirements
- `VoiceMesh.syncPeers` links the peers `meshLinks` returns and closes the rest.
- `onSignal` takes a new offer only when `meshLinks`, with the offerer counted as linked, includes it.
- `window.__voice.setLinkCap(n)` sets the cap for a page, and `window.__voice.clientId()` returns its awareness id.

## Acceptance Criteria
- [ ] AC-1: Capped crowd
  - Given four people in voice within 300 units, each page with the cap set to 2
  - When the links settle
  - Then each page holds 1 or 2 links
- [ ] AC-2: Links at both ends
  - Given the same four pages
  - When the links settle
  - Then each page's peer lists the page back
- [ ] AC-3: Small group unchanged
  - Given the existing range and voice mesh end-to-end tests
  - When they run with the default cap
  - Then they pass

## Non-Functional Requirements
- NFR-001.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: offers relayed by `sync-server`
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: an offer outside the rule gets no answer
- [ ] Logging policy: none new
