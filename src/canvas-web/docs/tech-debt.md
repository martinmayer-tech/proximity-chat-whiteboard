---
title: "Tech debt - canvas-web"
summary: "Known costs in the bundle and the board view tests."
---
# Tech debt

- **Sign-in library on every load.** The `auth` chunk of 67 kB loads even when sign-in is off (ADR-0021).
- **Board view rendering.** Unit tests cover the logic in `board-input.ts`. The PixiJS drawing in `board-view.ts` has end-to-end tests only.
