/**
 * Maps board positions to the audio scene (ADR-0010). Positions stay in world units,
 * so camera zoom and pan never change what a person hears.
 */
import type { Point } from "proximity-model";

export { audioPosition, type AudioPoint } from "proximity-model";

/** Below this distance in world units, a voice plays at full gain. */
export const REF_DISTANCE = 300;

export type BoardPoint = Point;

/** The gain of the Web Audio `inverse` distance model with rolloff 1. */
export function distanceGain(distance: number): number {
  return REF_DISTANCE / Math.max(distance, REF_DISTANCE);
}

/** The listener stands at the own cursor, else the last own cursor, else the view centre. */
export function listenerPosition(own: BoardPoint | null, last: BoardPoint | null, viewCentre: BoardPoint): BoardPoint {
  return own ?? last ?? viewCentre;
}
