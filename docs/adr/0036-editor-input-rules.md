---
title: "ADR 0036: Editor input rules"
summary: "Only the unauthorised refusal signs the person out, editor keys wait for a composition to end, and a closed editor gives focus back to the canvas."
status: "accepted"
component: "canvas-web"
version: "0.28.0"
---
# ADR-0036 - Editor input rules

**Feature:** 0000046-editor-input-fixes
**Decided by:** agent
**Date:** 2026-12-12T15:02:13Z

## Context

The page signed the person out on every refusal, including a refused origin or board name. The editor closed on Enter during an input method composition, which left half-built words. After an edit closed by Enter or Escape, focus fell to the page body, so Delete did nothing.

## Decision

- `signsOut(reason)` is true only for `unauthorised`. Only then does the page sign the person out.
- The editor ignores a key event with `isComposing` set or key code 229.
- When the editor closes while it holds focus, the canvas takes focus without a scroll.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Sign out on any refusal | Fails closed | A refused origin drops a valid sign-in | Only `unauthorised` speaks to the token |
| Close on `compositionend` with Enter | Exact | Browsers order the events differently | The flag and key code 229 cover current browsers |
| Always focus the canvas on close | One rule | A blur close takes focus back from the field the person chose | Focus moves only when the editor held it |

## Consequences

**Positive:**
- Input method typing works, Delete works after an edit, and a bad origin keeps the sign-in.

**Negative:**
- A new refusal reason that needs sign-out must join `signsOut`.

**Risks:**
- A browser that sends neither flag keeps the old fault.
