---
title: "Backlog Entry: 0000113 - Scan value cleanup"
summary: "The secret scan still allows one made-up record id that only a merged branch held."
status: "open"
priority: "low"
theme: "security"
---
# Backlog Entry: 0000113 - Scan value cleanup

**Source feature:** 0000088-multi-replica-revoke

**Source phase:** P4

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-28

---

## Problem

`.github/gitleaks.toml` allows one record id from a commit of PR #107. The squash kept that commit off `main`, so the entry has no use now. It matches one made-up value and hides nothing else.

## Suggested Action

Remove the entry and its comment, and set the count in `test-req-001-ci-safeguards.test.ts` back to 2.

## Why Deferred

The entry had to stay until the merge of PR #107, which ended the roadmap.
