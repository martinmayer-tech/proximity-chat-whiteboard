import type { Point } from "proximity-client";

/** Tracks where a person speaks and listens from: the cursor, then the last cursor, then the centre of the view (ADR-0010). */
export class VoicePosition {
  private last: Point | null = null;
  private viewCentre: (() => Point) | null = null;
  private readonly send: (point: Point) => void;

  constructor(send: (point: Point) => void) {
    this.send = send;
  }

  get point(): Point | null {
    return this.last ?? this.viewCentre?.() ?? null;
  }

  /** A rebuilt board sets its own view here. The last cursor stays. Voice can start before the view, so its centre goes out. */
  setViewCentre(viewCentre: (() => Point) | null): void {
    this.viewCentre = viewCentre;
    this.cameraMoved();
  }

  /** `null` means that the pointer left the board, and the person stays at the last cursor. */
  pointer(world: Point | null): void {
    if (!world) return;
    this.last = world;
    this.send(world);
  }

  /** Before the first cursor, the person stands at the centre of the view, so a pan moves them. */
  cameraMoved(): void {
    const { point } = this;
    if (!this.last && point) this.send(point);
  }
}
