import { describe, expect, it } from "vitest";
import { panBy, screenToWorld, worldToScreen, zoomAt } from "./camera.ts";
import type { Camera } from "./camera.ts";

describe("req-003-infinite-canvas: camera", () => {
  it("AC-1: zoom around the pointer keeps the World point under the Screen point", () => {
    const camera: Camera = { x: 0, y: 0, zoom: 1 };
    const pointer = { x: 200, y: 100 };
    const before = screenToWorld(camera, pointer);
    const zoomed = zoomAt(camera, pointer, 1);
    expect(zoomed.zoom).toBeCloseTo(1.1);
    const after = screenToWorld(zoomed, pointer);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it("AC-1: zoom around the pointer holds for a panned camera and zoom out", () => {
    const camera: Camera = { x: -340, y: 75, zoom: 2.5 };
    const pointer = { x: 513, y: 77 };
    const before = screenToWorld(camera, pointer);
    const zoomed = zoomAt(camera, pointer, -3);
    expect(zoomed.zoom).toBeCloseTo(2.5 / 1.1 ** 3);
    const after = screenToWorld(zoomed, pointer);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it("AC-2: zoom stays at 8 when zooming in again", () => {
    const camera: Camera = { x: 10, y: 20, zoom: 8 };
    const zoomed = zoomAt(camera, { x: 200, y: 100 }, 1);
    expect(zoomed.zoom).toBe(8);
  });

  it("AC-2: zoom stays at 0.1 when zooming out again", () => {
    const camera: Camera = { x: 10, y: 20, zoom: 0.1 };
    expect(zoomAt(camera, { x: 5, y: 5 }, -4).zoom).toBe(0.1);
  });

  it("AC-3: dragging empty canvas by (50, 30) moves the same World point 50 px right and 30 px down", () => {
    const camera: Camera = { x: 0, y: 0, zoom: 1 };
    const world = { x: 120, y: 80 };
    const start = worldToScreen(camera, world);
    const panned = panBy(camera, 50, 30);
    const end = worldToScreen(panned, world);
    expect(end.x - start.x).toBeCloseTo(50);
    expect(end.y - start.y).toBeCloseTo(30);
  });

  it("AC-3: pan holds at a zoom other than 1", () => {
    const camera: Camera = { x: 5, y: 9, zoom: 4 };
    const world = { x: 7, y: 11 };
    const start = worldToScreen(camera, world);
    const end = worldToScreen(panBy(camera, 50, 30), world);
    expect(end.x - start.x).toBeCloseTo(50);
    expect(end.y - start.y).toBeCloseTo(30);
  });

  it("round trip: screenToWorld(worldToScreen(p)) equals p", () => {
    const camera: Camera = { x: -17.5, y: 230, zoom: 3.3 };
    const point = { x: 42.25, y: -9 };
    const back = screenToWorld(camera, worldToScreen(camera, point));
    expect(back.x).toBeCloseTo(point.x);
    expect(back.y).toBeCloseTo(point.y);
  });

  it("maps Screen points with screen = (world - camera) * zoom", () => {
    expect(worldToScreen({ x: 10, y: 20, zoom: 2 }, { x: 15, y: 30 })).toEqual({ x: 10, y: 20 });
  });
});
