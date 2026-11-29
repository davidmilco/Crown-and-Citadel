import type { Coord } from '@/engine/types';
import { TILE_SIZE } from '@/renderer/pixelRenderer';

export interface Camera {
  /** World-pixel X at the left edge of the viewport */
  x: number;
  /** World-pixel Y at the top edge of the viewport */
  y: number;
  /** Scale factor (1 = native 48px per tile) */
  zoom: number;
}

export const MIN_ZOOM = 0.55;
export const MAX_ZOOM = 1.65;

export function clampCamera(
  cam: Camera,
  mapWidthTiles: number,
  mapHeightTiles: number,
  viewWidthPx: number,
  viewHeightPx: number
): Camera {
  const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cam.zoom));
  const worldW = mapWidthTiles * TILE_SIZE;
  const worldH = mapHeightTiles * TILE_SIZE;
  const visibleW = viewWidthPx / zoom;
  const visibleH = viewHeightPx / zoom;

  let x: number;
  if (worldW <= visibleW) {
    // Center horizontally when map fits inside viewport
    x = -(visibleW - worldW) / 2;
  } else {
    x = Math.max(0, Math.min(worldW - visibleW, cam.x));
  }

  let y: number;
  if (worldH <= visibleH) {
    // Center vertically when map fits inside viewport
    y = -(visibleH - worldH) / 2;
  } else {
    y = Math.max(0, Math.min(worldH - visibleH, cam.y));
  }

  return { x, y, zoom };
}

export function centerCameraOnTile(
  cam: Camera,
  tile: Coord,
  mapWidthTiles: number,
  mapHeightTiles: number,
  viewWidthPx: number,
  viewHeightPx: number
): Camera {
  const visibleW = viewWidthPx / cam.zoom;
  const visibleH = viewHeightPx / cam.zoom;
  const targetX = (tile.x + 0.5) * TILE_SIZE - visibleW / 2;
  const targetY = (tile.y + 0.5) * TILE_SIZE - visibleH / 2;
  return clampCamera(
    { x: targetX, y: targetY, zoom: cam.zoom },
    mapWidthTiles,
    mapHeightTiles,
    viewWidthPx,
    viewHeightPx
  );
}

export function fitMapCamera(
  mapWidthTiles: number,
  mapHeightTiles: number,
  viewWidthPx: number,
  viewHeightPx: number
): Camera {
  const worldW = mapWidthTiles * TILE_SIZE;
  const worldH = mapHeightTiles * TILE_SIZE;
  const fitZoom = Math.min(viewWidthPx / worldW, viewHeightPx / worldH, 1.15);
  return clampCamera(
    { x: 0, y: 0, zoom: fitZoom },
    mapWidthTiles,
    mapHeightTiles,
    viewWidthPx,
    viewHeightPx
  );
}

export function zoomCameraAtPoint(
  cam: Camera,
  nextZoomRaw: number,
  screenX: number,
  screenY: number,
  mapWidthTiles: number,
  mapHeightTiles: number,
  viewWidthPx: number,
  viewHeightPx: number
): Camera {
  const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoomRaw));
  // Keep the world point under (screenX, screenY) anchored
  const worldX = cam.x + screenX / cam.zoom;
  const worldY = cam.y + screenY / cam.zoom;
  const nextX = worldX - screenX / nextZoom;
  const nextY = worldY - screenY / nextZoom;
  return clampCamera(
    { x: nextX, y: nextY, zoom: nextZoom },
    mapWidthTiles,
    mapHeightTiles,
    viewWidthPx,
    viewHeightPx
  );
}

export function screenToTile(
  screenX: number,
  screenY: number,
  cam: Camera,
  mapWidthTiles: number,
  mapHeightTiles: number
): Coord | null {
  const worldX = cam.x + screenX / cam.zoom;
  const worldY = cam.y + screenY / cam.zoom;
  const tx = Math.floor(worldX / TILE_SIZE);
  const ty = Math.floor(worldY / TILE_SIZE);
  if (tx < 0 || ty < 0 || tx >= mapWidthTiles || ty >= mapHeightTiles) {
    return null;
  }
  return { x: tx, y: ty };
}
