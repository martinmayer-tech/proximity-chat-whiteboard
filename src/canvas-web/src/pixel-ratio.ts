/** The window parts the watcher needs. Tests pass their own. */
export interface RatioWindow {
  readonly devicePixelRatio: number;
  matchMedia(query: string): {
    addEventListener(type: "change", listener: () => void): void;
    removeEventListener(type: "change", listener: () => void): void;
  };
}

/**
 * Calls `onChange` with each new device pixel ratio, as a browser zoom or a move to another monitor changes it (ADR-0060).
 * A media query matches only the current ratio, so the watcher arms a new one after each change. Returns a stop function.
 */
export function watchPixelRatio(win: RatioWindow, onChange: (ratio: number) => void): () => void {
  let disarm = () => {};
  const arm = () => {
    const query = win.matchMedia(`(resolution: ${win.devicePixelRatio}dppx)`);
    const listener = () => {
      disarm();
      onChange(win.devicePixelRatio);
      arm();
    };
    query.addEventListener("change", listener);
    disarm = () => query.removeEventListener("change", listener);
  };
  arm();
  return () => disarm();
}
