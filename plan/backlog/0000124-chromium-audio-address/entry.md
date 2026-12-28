---
title: "Backlog Entry: 0000124 - Chromium audio address"
summary: "In one CI run, Chromium did not connect audio in 4 of 10 tests when LiveKit offered the runner's own address."
status: "open"
priority: "low"
theme: "quality"
---
# Backlog Entry: 0000124 - Chromium audio address

**Source feature:** 0000115-proximity-server

**Source phase:** P2

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-28

---

## Problem

The browser tests of `proximity-client` offered the runner's own address and the loopback at once. On commit ca34e4d, voice stayed at `joining` for 15 seconds in 4 of 10 Chromium tests. Firefox and WebKit passed. LiveKit started each session, and the audio path never opened.

The fault did not occur in 24 local runs, 6 of them with a second network interface. The cause is unknown. A likely one is that LiveKit answered through another interface of the runner, such as the one of Docker.

The tests now offer Chromium the loopback alone, as before.

## Suggested Action

- Log the ICE candidates on both sides in a failed run.

## Why Deferred

The address in the tests is not one that a deployment uses. The `shared-server` job of CI tests the real setup: LiveKit in Docker, on a runner with several interfaces. Chromium passed there.
