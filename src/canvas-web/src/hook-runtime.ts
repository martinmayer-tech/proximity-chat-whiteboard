/** A small hook runtime with React's dependency rules, for tests. The node test run has no DOM. */
interface Slot {
  value?: unknown;
  deps?: readonly unknown[] | undefined;
  cleanup?: (() => void) | undefined;
}
const runtime = { slots: [] as Slot[], index: 0, effects: [] as Array<() => void> };
const changed = (a?: readonly unknown[], b?: readonly unknown[]) => !a || !b || a.some((v, i) => !Object.is(v, b[i]));
const slot = () => (runtime.slots[runtime.index++] ??= {});

const memoised = (make: () => unknown, deps?: readonly unknown[]) => {
  const own = slot();
  if (changed(own.deps, deps)) {
    own.value = make();
    own.deps = deps;
  }
  return own.value;
};

/** Stands in for the `react` module, through `vi.mock`. */
export const fakeReact = {
  useMemo: memoised,
  useCallback: (fn: unknown, deps?: readonly unknown[]) => memoised(() => fn, deps),
  useRef: (value: unknown) => memoised(() => ({ current: value }), []),
  useState: (initial: unknown) => {
    const own = slot();
    if (!("value" in own)) own.value = typeof initial === "function" ? (initial as () => unknown)() : initial;
    return [own.value, (next: unknown) => (own.value = typeof next === "function" ? (next as (v: unknown) => unknown)(own.value) : next)];
  },
  useEffect: (effect: () => (() => void) | undefined, deps?: readonly unknown[]) => {
    const own = slot();
    if (!changed(own.deps, deps)) return;
    own.deps = deps;
    runtime.effects.push(() => {
      own.cleanup?.();
      own.cleanup = effect() ?? undefined;
    });
  },
  useSyncExternalStore: (_subscribe: unknown, snapshot: () => unknown) => snapshot(),
};

/** Forgets every hook, as an unmount does. */
export function resetHooks(): void {
  for (const { cleanup } of runtime.slots) cleanup?.();
  runtime.slots = [];
}

/** Renders one component by itself, then runs its effects. */
export function render<T>(component: () => T): T {
  runtime.index = 0;
  const output = component();
  for (const run of runtime.effects.splice(0)) run();
  return output;
}

export type Element = { type: unknown; props: Record<string, unknown> & { children?: unknown } } | null;
/** Finds the props of a child component by name, or of a tag. */
export function find(node: unknown, name: string): Record<string, unknown>[] {
  if (Array.isArray(node)) return node.flatMap((child) => find(child, name));
  if (typeof node !== "object" || node === null || !("props" in node)) return [];
  const { type, props } = node as NonNullable<Element>;
  const own = type === name || (typeof type === "function" && type.name === name) ? [props] : [];
  return [...own, ...find(props.children, name)];
}
