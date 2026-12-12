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
