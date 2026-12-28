---
title: "Proximity server purpose"
summary: "What proximity-server does, and what it does not own."
---
# Purpose

`proximity-server` gives any app live spaces with positions, voice, and text (ADR-0100, ADR-0102). It checks each Keycloak token, holds each space in memory, and hands out audio tokens for LiveKit.

It owns tickets, live positions, and recent messages. It writes nothing to disk.

## Not responsible for

- Who may enter a space. The app's backend decides, and asks for a ticket.
- Carrying audio. LiveKit does that.
- Accounts. Keycloak holds them.
