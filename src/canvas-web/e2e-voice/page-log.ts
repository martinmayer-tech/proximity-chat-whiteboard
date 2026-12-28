import type { BrowserContext } from "@playwright/test";

/** The warnings and errors of the pages of one test. */
const lines: string[] = [];

export function clearPageLog(): void {
  lines.length = 0;
}

export function pageLog(): string {
  return ["--- pages", ...lines].join("\n");
}

/** Keeps what each page of the context prints as a warning or an error. */
export function recordPages(context: BrowserContext): void {
  const add = (line: string): void => void lines.push(`${new Date().toISOString()} ${line}`);
  context.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") add(`${message.type()}: ${message.text()}`);
  });
  context.on("weberror", (error) => add(`uncaught: ${String(error.error())}`));
}
