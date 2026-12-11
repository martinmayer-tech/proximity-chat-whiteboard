---
title: "Backlog Entry: 0000020 - Message when WebGL can't start"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "usability"
---
# Backlog Entry: 0000020 - Message when WebGL can't start

**Source feature:** 0000006-positional-audio

**Source phase:** P0

**Deferral source:** found in the baseline run

**Date filed:** 2026-12-11

---

## Problem

Chromium gives each browser at most 16 WebGL contexts. When `canvas-web` asks for a seventeenth, PixiJS never finishes its start, and the page shows no board and no message. The console shows no error either.

## Suggested Action

Give `BoardView.create` a time limit, and catch a refused or lost WebGL context. Show a message that asks the person to close other board tabs, and log the cause.

## Why Deferred

A person rarely holds 16 board tabs open. The e2e suite hit the limit because its tests never closed their browser contexts, and 0000006 fixes that.
