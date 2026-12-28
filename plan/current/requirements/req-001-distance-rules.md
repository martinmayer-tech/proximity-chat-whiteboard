---
title: "Requirement: REQ-001 - Distance rules"
summary: "A package checks points and distances, and gives volume, range, and audio place for the caller's own distances."
status: "active"
version: "0.83.0"
---
# Requirement: REQ-001 - Distance rules

**Feature:** 0000114-proximity-model
**Source:** US-001, AC-001, AC-002, AC-004
**Priority:** must-have

## User Story

As an app developer, I want one set of rules that takes my own numbers.

## Functional Requirements
- `parsePoint` and `parseDistances` return a clean copy, or `undefined` for a bad value.
- `rangeGain`, `distanceGain`, `inRange`, `distanceBetween`, and `audioPosition` give the results of today for the whiteboard's numbers.
- CI runs the unit and mutation tests of the package, and the ruleset lists the new check.

## Acceptance Criteria
- [ ] AC-1: Checks
  - Given a value that is not a finite point within 1e9, or distances out of order
  - When a parser reads it
  - Then it returns `undefined`
- [ ] AC-2: Rules
  - Given two sets of distances
  - When the rules run at the same distance
  - Then each gives the volume and range of its own set
- [ ] AC-3: CI
  - Given a pull request
  - When CI runs
  - Then it tests the package and holds its floors

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: a point or a set of distances
- [ ] Allowed character pattern: finite numbers
- [ ] maximum length: 1e9
- [ ] Failure behaviour: `undefined`
- [ ] Logging policy: none
