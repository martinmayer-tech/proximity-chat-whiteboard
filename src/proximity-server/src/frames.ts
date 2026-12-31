/** Checks the frames that a page sends (ADR-0102). `docs/live-protocol.md` describes each one. */
import { POINT_LIMIT, type ClientFrame } from "proximity-model";
import { z } from "zod";

/** The largest frame, in bytes. It leaves room for a long access token. */
export const MAX_FRAME_BYTES = 16 * 1024;

const coordinate = z.number().min(-POINT_LIMIT).max(POINT_LIMIT);
const point = z.object({ x: coordinate, y: coordinate });

// An unknown field is dropped, not refused, so a newer SDK can talk to an older service.
export const clientFrame = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("join"),
    accessToken: z.string().min(1),
    ticket: z.string().min(1).max(256).optional(),
    position: point.optional(),
  }),
  z.object({ type: z.literal("token"), accessToken: z.string().min(1) }),
  z.object({ type: z.literal("move"), position: point, facing: z.number().min(0).max(360).optional() }),
  z.object({ type: z.literal("voice"), state: z.enum(["off", "muted", "live"]) }),
  z.object({ type: z.literal("audio") }),
  z.object({ type: z.literal("ping") }),
  z.object({ type: z.literal("say"), text: z.string(), ref: z.string().min(1).max(64), position: point.optional() }),
]);

/** Returns a clean copy of the frame, or `undefined` for a frame that breaks the protocol. */
export function parseFrame(raw: string): ClientFrame | undefined {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return undefined;
  }
  return clientFrame.safeParse(value).data;
}
