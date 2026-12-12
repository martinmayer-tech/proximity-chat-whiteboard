---
title: "Backlog Entry: 0000049 - Note text overflow"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "polish"
---
# Backlog Entry: 0000049 - Note text overflow

**Source feature:** none (bug hunt pass 2, ADR-0028)

**Source phase:** P0

**Deferral source:** low impact or plausible finding

**Date filed:** 2026-12-12

---

## Problem

Long note text runs past the note's edges over other content, and the overflow can't select the note.

## Suggested Action

Mask the note container, or cut the text to fit with an ellipsis.

## Why Deferred

The text stays readable in the editor, and no data changes.
