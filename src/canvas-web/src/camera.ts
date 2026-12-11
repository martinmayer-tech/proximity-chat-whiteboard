export interface Point {
  x: number;
  y: number;
}

/** World point at the top-left of the window, plus the scale. screen = (world - {x,y}) * zoom. */
export interface Camera {
  x: number;
  y: number;
  zoom: number;
}

export const ZOOM_STEP = 1.1;
export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 8;

export function worldToScreen(camera: Camera, world: Point): Point {
  return { x: (world.x - camera.x) * camera.zoom, y: (world.y - camera.y) * camera.zoom };
}

export function screenToWorld(camera: Camera, screen: Point): Point {
  return { x: screen.x / camera.zoom + camera.x, y: screen.y / camera.zoom + camera.y };
}

/** Moves the content by a screen delta, so the camera moves the opposite way in world units. */
export function panBy(camera: Camera, dxScreen: number, dyScreen: number): Camera {
  return { ...camera, x: camera.x - dxScreen / camera.zoom, y: camera.y - dyScreen / camera.zoom };
}

/** Zooms by `steps` of 1.1 and keeps the world point under `screenPoint` fixed. */
export function zoomAt(camera: Camera, screenPoint: Point, steps: number): Camera {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, camera.zoom * ZOOM_STEP ** steps));
  const world = screenToWorld(camera, screenPoint);
  return { x: world.x - screenPoint.x / zoom, y: world.y - screenPoint.y / zoom, zoom };
}
