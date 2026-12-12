/** One JavaScript file of a build, by name and size. */
export interface Chunk {
  name: string;
  bytes: number;
}

/** The largest size a built chunk may have before compression (ADR-0021). Vite warns above it. */
export const CHUNK_LIMIT_BYTES = 500_000;

/** The name of each chunk whose size passes the limit. */
export function oversizeChunks(chunks: readonly Chunk[], limit = CHUNK_LIMIT_BYTES): string[] {
  return chunks.filter((chunk) => chunk.bytes > limit).map((chunk) => chunk.name);
}

const RENDERER = /^(WebGLRenderer|WebGPURenderer|CanvasRenderer)-/;

/** Each PixiJS renderer chunk that a page loads at once, through a script tag or a module preload. */
export function rendererPreloads(html: string): string[] {
  const loaded = [...html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+\.js)"/g)];
  return loaded.map((match) => (match[1] ?? "").split("/").pop() ?? "").filter((name) => RENDERER.test(name));
}
