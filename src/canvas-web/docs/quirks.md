---
title: "Quirks - canvas-web"
summary: "Behaviour that differs from what a reader might expect from the code."
---
# Quirks

- The note editor is a DOM textarea over the note. PixiJS has no text field. Enter without Shift and blur commit the text. Escape cancels the edit.
- `window.__board` exists in every build. No build flag gates it. Tests depend on it, so production builds expose it too.
- `main.tsx` does not wrap the app in React StrictMode. This avoids a second PixiJS initialisation in development.
- The bundle is about 620 kB, because PixiJS is not code-split. The main chunk measures 621,237 bytes.
- canvas-web owns one IndexedDB database per board name. `data-contract.md` describes it. Nothing clears an old copy.
- With the sync socket down, the page still shows the offline copy and the connection banner.
