---
title: "Requirement: REQ-004 - Member page"
summary: "The page shows members and invite links, accepts an invite, and explains a refusal."
status: "active"
version: "0.76.0"
---
# Requirement: REQ-004 - Member page

**Feature:** 0000095-board-membership
**Source:** US-001, US-002, AC-003, AC-008
**Priority:** must-have

## User Story

As a board owner, I want to invite and remove people from the page. Then my team joins without an operator.

## Functional Requirements
- A **Members** button opens a panel that lists members. The owner also sees invite and remove controls.
- An invite link is the page address with `#{board}?invite={code}`.
- The page takes the code out of the address before it opens the board.
- A refused person sees a page with the reason and a **Start a new board** button, and no canvas.
- A removal while the board is open shows the same page.

## Acceptance Criteria
- [ ] AC-1: Invite link
  - Given a signed-out person with an invite link
  - When they open it and sign in
  - Then they join the board, and the address no longer holds the code
- [ ] AC-2: Refused page
  - Given a signed-in person who is not a member
  - When they open the board
  - Then the page names the reason, draws no board, and offers a new board
- [ ] AC-3: Panel
  - Given an owner with one member
  - When they open the panel and remove the member
  - Then the list shows only the owner, and the member's page shows the refusal

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001 and REQ-002.

## Input Validation

- [ ] Input source: the address fragment
- [ ] Allowed character pattern: `^[A-Za-z0-9_-]{43}$` for the code
- [ ] maximum length: 43 characters
- [ ] Failure behaviour: the page ignores the code and opens the board
- [ ] Logging policy: none, since the page logs no code
