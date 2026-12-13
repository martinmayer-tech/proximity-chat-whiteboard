---
title: "Scope - HTTP body limits"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.35.0"
---
# Scope - HTTP body limits

**Feature:** 0000062-http-body-limits
**Version:** 0.35.0

## In Scope

- A body reader that discards the rest of an oversized body, then answers 413.
- A drain cap of 1 MiB, past which the server closes the connection.
- The UTF-16 unit in the `openapi.yaml` text fields and the agent tool text field.

## Out of Scope

- A code point limit in `board-model`.
- Streaming bodies.

## Deferred

- Nothing deferred.
