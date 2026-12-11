---
title: "Tech debt - canvas-web"
summary: "Known costs in the bundle, the tests, and the note rendering."
---
# Tech debt

- **Bundle size.** The main chunk is 621,237 bytes. PixiJS is not code-split, so every visitor downloads it on the first load.
- **No unit tests for the board view.** `board-view.ts` has no unit tests. The Playwright suite in `e2e/` covers its behaviour.
- **Full redraw on each update.** `drawNote` rebuilds every note on each document update. The cost grows with the note count.
