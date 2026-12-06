import type { Coord, GameState, TerrainType } from '@/engine/types';
import type { Camera } from '@/renderer/camera';
import { TILE_SIZE } from '@/renderer/constants';

const TERRAIN_MINI_COLORS: Record<TerrainType, string> = {
  plains: '#65a30d',
  woods: '#166534',
  mountain: '#78716c',
  road: '#d6c39c',
  bridge: '#b45309',
  river: '#0284c7',
  sea: '#0369a1',
  shoal: '#fde68a',
  reef: '#0c4a6e',
  wall: '#475569',
  gate: '#f59e0b',
  citadel: '#cbd5e1',
  village: '#fef08a',
  barracks: '#94a3b8',
  aerie: '#a78bfa',
  harbor: '#38bdf8',
  war_shrine: '#fb7185',
  aegis_shrine: '#60a5fa',
  sun_shrine: '#fde047',
  waygate: '#22d3ee',
  cursed_bog: '#6b21a8',
};

export function renderMinimap(
  ctx: CanvasRenderingContext2D,
  game: GameState,
  camera: Camera,
  viewWidthPx: number,
  viewHeightPx: number,
  miniW: number,
  miniH: number
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#090f1d';
  ctx.fillRect(0, 0, miniW, miniH);

  const cellW = miniW / game.width;
  const cellH = miniH / game.height;

  // 1. Terrain & owned properties
  for (let y = 0; y < game.height; y++) {
    for (let x = 0; x < game.width; x++) {
      const tile = game.tiles[y][x];
      if (tile.owner === 'solaria') {
        ctx.fillStyle = tile.terrain === 'citadel' ? '#60a5fa' : '#2563eb';
      } else if (tile.owner === 'ironhold') {
        ctx.fillStyle = tile.terrain === 'citadel' ? '#f87171' : '#dc2626';
      } else {
        ctx.fillStyle = TERRAIN_MINI_COLORS[tile.terrain];
      }
      ctx.fillRect(
        Math.floor(x * cellW),
        Math.floor(y * cellH),
        Math.ceil(cellW),
        Math.ceil(cellH)
      );
    }
  }

  // 2. Unit dots & Hero gold markers
  for (const unit of game.units) {
    const cx = (unit.x + 0.5) * cellW;
    const cy = (unit.y + 0.5) * cellH;
    const r = Math.max(2.2, Math.min(cellW, cellH) * 0.38);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - r - 1, cy - r - 1, (r + 1) * 2, (r + 1) * 2);

    if (unit.heroId) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    } else {
      ctx.fillStyle = unit.owner === 'solaria' ? '#93c5fd' : '#fca5a5';
      ctx.fillRect(cx - r + 0.5, cy - r + 0.5, r * 2 - 1, r * 2 - 1);
    }
  }

  // 3. Camera Viewport Box
  const worldW = game.width * TILE_SIZE;
  const worldH = game.height * TILE_SIZE;
  const visibleW = viewWidthPx / camera.zoom;
  const visibleH = viewHeightPx / camera.zoom;

  const vx = (Math.max(0, camera.x) / worldW) * miniW;
  const vy = (Math.max(0, camera.y) / worldH) * miniH;
  const vw = Math.min(miniW, (visibleW / worldW) * miniW);
  const vh = Math.min(miniH, (visibleH / worldH) * miniH);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(vx + 1, vy + 1, Math.max(8, vw - 2), Math.max(8, vh - 2));
}

export function minimapPointToTile(
  mx: number,
  my: number,
  miniW: number,
  miniH: number,
  mapW: number,
  mapH: number
): Coord {
  const tx = Math.max(0, Math.min(mapW - 1, Math.floor((mx / miniW) * mapW)));
  const ty = Math.max(0, Math.min(mapH - 1, Math.floor((my / miniH) * mapH)));
  return { x: tx, y: ty };
}
