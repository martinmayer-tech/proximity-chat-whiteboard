// PixiJS builds shader code with eval unless this module swaps it out, and the policy allows no eval (ADR-0017).
import "pixi.js/unsafe-eval";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("missing #root element");
createRoot(root).render(<App />);
