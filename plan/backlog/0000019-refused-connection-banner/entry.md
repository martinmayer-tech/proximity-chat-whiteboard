---
title: "Backlog Entry: 0000019 - Banner for a refused connection"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "usability"
---
# Backlog Entry: 0000019 - Banner for a refused connection

**Source feature:** 0000005-voice-chat-mesh

**Source phase:** P3

**Deferral source:** found in verification

**Date filed:** 2026-12-11

---

## Problem

`sync-server` refuses a bad origin, board name, or token in `onAuthenticate`, after the WebSocket opens. `canvas-web` reads the open socket as connected, so it hides the "Disconnected, retrying" banner. The board never syncs, and the person sees no sign of the refusal.

## Suggested Action

Show the banner until the provider reports `synced`, or show a distinct message when the provider raises `authenticationFailed`. Add an e2e test that starts the page against a server that refuses its origin.

## Why Deferred

The voice feature doesn't change connection handling. The gap predates 0000005 and needs its own test.
