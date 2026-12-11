/**
 * Maps board positions to the audio scene (ADR-0010). Positions stay in world units,
 * so camera zoom and pan never change what a person hears.
 */

/** Below this distance in world units, a voice plays at full gain. */
export const REF_DISTANCE = 300;

export interface BoardPoint {
  x: number;
  y: number;
}

export interface AudioPoint {
  x: number;
  y: number;
  z: number;
}

/** World x maps to audio x and world y to audio z, so a cursor higher on the board sounds ahead. */
export function audioPosition(point: BoardPoint): AudioPoint {
  return { x: point.x, y: 0, z: point.y };
}

/** The gain of the Web Audio `inverse` distance model with rolloff 1. */
export function distanceGain(distance: number): number {
  return REF_DISTANCE / Math.max(distance, REF_DISTANCE);
}

/** The listener stands at the own cursor, else the last own cursor, else the view centre. */
export function listenerPosition(own: BoardPoint | null, last: BoardPoint | null, viewCentre: BoardPoint): BoardPoint {
  return own ?? last ?? viewCentre;
}
