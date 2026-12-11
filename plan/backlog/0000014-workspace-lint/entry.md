---
title: "Backlog Entry: 0000014 - Add ESLint to the workspace"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "quality"
---
# Backlog Entry: 0000014 - Add ESLint to the workspace

**Source feature:** 0000001-shared-canvas-skeleton

**Source phase:** P3

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-11

---

## Problem

The workspace has no lint step. P3 found no lint command to run, so CI checks types and tests only.

## Suggested Action

Add `eslint` with `typescript-eslint` at the root, a `lint` script, and a lint step in `.github/workflows/app-ci.yml`.

## Why Deferred

A lint setup adds tool dependencies outside the approved list of 0000001 and needs its own ADR.
