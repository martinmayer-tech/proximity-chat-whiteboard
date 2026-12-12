---
title: "Tech debt - canvas-web"
summary: "Known costs in the bundle and the board view tests."
---
# Tech debt

- **Bundle size.** The main chunk is 621,237 bytes. PixiJS is not code-split, so every visitor downloads it on the first load.
- **Board view rendering.** Unit tests cover the logic in `board-input.ts`. The PixiJS drawing in `board-view.ts` has end-to-end tests only.
