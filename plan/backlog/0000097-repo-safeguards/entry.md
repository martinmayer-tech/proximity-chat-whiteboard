---
title: "Backlog Entry: 0000097 - Repository safeguards"
summary: "The public repository has no branch protection, secret scanning, or audit in CI."
status: "open"
priority: "low"
theme: "security"
---
# Backlog Entry: 0000097 - Repository safeguards

**Source feature:** none (human request)

**Source phase:** none (human request)

**Deferral source:** human request

**Date filed:** 2026-12-25

---

## Problem

The repository is public. `main` has no branch protection or ruleset. Secret scanning, push protection, and Dependabot security updates are off. CI runs no dependency audit.

## Suggested Action

Add `pnpm audit` to CI. Turn on secret scanning, push protection, and Dependabot security updates. Protect `main` with required checks.

## Why Deferred

The human asked to file the security scan findings of 2026-12-25 and fix them as the eighth goal. Row order sets the pickup.
