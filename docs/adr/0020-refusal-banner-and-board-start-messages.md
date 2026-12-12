---
title: "ADR 0020: Refusal banner and board start messages"
summary: "canvas-web keeps the first refusal reason per board page and maps it to a fixed banner sentence. The board start has a 10 second limit and a message."
status: "proposed"
component: "canvas-web"
version: "0.14.0"
---
# ADR-0020 - Refusal banner and board start messages

**Feature:** 0000028-failure-messages
**Decided by:** agent
**Date:** 2026-12-12T02:18:41Z

## Context

`sync-server` refuses a connection in `onAuthenticate` with a reason, and the socket stays open. The size cap closes one document with reason `board-too-large`. The banner reads only the socket status, so the page looks connected after any refusal. PixiJS falls back to a 2D canvas without WebGL, but with no canvas context its start throws, and the page shows nothing.

## Decision

- `createRefusal()` keeps the first refusal reason for one board page. The provider's `onAuthenticationFailed` and `onClose` settings feed it.
- Only the close reason `board-too-large` counts as a refusal. Other closes are ordinary drops, and the provider retries them.
- The refusal stays until the page reloads or the board changes, because the provider opens no new document connection on the open socket.
- `connectionNotice` maps each known reason to a fixed sentence and an unknown one to a general sentence. The banner never shows server text.
- `BoardView.create` runs under a 10 second limit. A rejection or the limit shows a start message. A late start still shows the board.
- A lost WebGL context shows a stop message until the context returns.
- The 2D canvas fallback of PixiJS stays.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Show the banner until the provider reports `synced` | One rule for every case | Says nothing about the cause, and `synced` comes before a size refusal | People need the cause to act |
| Show the server's reason text | No mapping table | A server could put any text in the page | Fixed sentences are safer and clearer |
| Clear the refusal on the next connect | The banner goes once the cause is fixed | The provider does not reconnect a refused document | It would hide a live refusal |
| Force WebGL and show a message without it | One renderer to test | Blocks people whose browser has WebGL off | The 2D fallback already works |

## Consequences

**Positive:**
- A refused page says why, and that its changes stay on the device. A blank board says what to try.

**Negative:**
- A refusal stays on screen until a reload, even if the cause goes away.

**Risks:**
- A new server reason shows the general sentence until the table gains it.
