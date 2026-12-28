/** One JavaScript file of a build, by name and size. */
export interface Chunk {
  name: string;
  bytes: number;
}

/** The largest size a built chunk may have before compression (ADR-0021). Vite warns above it. */
export const CHUNK_LIMIT_BYTES = 500_000;

const LIVEKIT = /^livekit-client\b/;

/** LiveKit ships as one file, which a page fetches only on a voice join. It measured 613 084 bytes (ADR-0103). */
export const LIVEKIT_LIMIT_BYTES = 650_000;

/** The name of each chunk whose size passes its limit. */
export function oversizeChunks(chunks: readonly Chunk[]): string[] {
  return chunks.filter(({ name, bytes }) => bytes > (LIVEKIT.test(name) ? LIVEKIT_LIMIT_BYTES : CHUNK_LIMIT_BYTES)).map(({ name }) => name);
}

const RENDERER = /^(WebGLRenderer|WebGPURenderer|CanvasRenderer)-/;

/** Each chunk that a page loads at once, through a script tag or a module preload. */
export function firstLoad(html: string): string[] {
  const loaded = [...html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+\.js)"/g)];
  return loaded.map((match) => (match[1] ?? "").split("/").pop() ?? "");
}

/** Each PixiJS renderer chunk that a page loads at once. */
export function rendererPreloads(html: string): string[] {
  return firstLoad(html).filter((name) => RENDERER.test(name));
}

/** The chunks that a script pulls in as soon as it loads. A dynamic import has a bracket, so it does not count. */
export function staticImports(script: string): string[] {
  return [...script.matchAll(/(?:\bfrom|\bimport)\s*["']\.\/([^"']+\.js)["']/g)].map((match) => match[1] ?? "");
}
