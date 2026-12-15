---
title: "Scope - HTTP edge answers"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.44.0"
---
# Scope - HTTP edge answers

**Feature:** 0000048-http-edge-answers
**Version:** 0.44.0

## In Scope

- A JSON 404 for an upgrade on any `/api/` path other than the event stream.
- The path of an absolute-form request line.
- `Cache-Control: no-store` on `/healthz` and on upgrade refusals.
- 415 on the note writes in `openapi.yaml`.

## Out of Scope

- Board sync on the root path.
- New routes.

## Deferred

- Nothing deferred.
