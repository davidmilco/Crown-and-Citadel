import { useEffect, useRef } from 'react';
import { MAP_REGISTRY, type MapId } from '@/data/maps';
import type { GameState } from '@/engine/types';
import { getBiomeForMap } from '@/renderer/biomes';

const previewCache = new Map<MapId, GameState>();

function getCachedMapState(mapId: MapId): GameState {
  let g = previewCache.get(mapId);
  if (!g) {
    const entry = MAP_REGISTRY[mapId];
    g = entry.create(1, true, entry.defaultHero, entry.defaultEnemyHero);
    previewCache.set(mapId, g);
  }
  return g;
}

interface MapPreviewCanvasProps {
  mapId: MapId;
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Renders a crisp, biome-colored pixel-art preview of any battlefield map,
 * preserving its true aspect ratio (panoramic, square, or vertical).
 */
export function MapPreviewCanvas({
  mapId,
  width = 240,
  height = 128,
  className = 'map-preview-canvas',
}: MapPreviewCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const game = getCachedMapState(mapId);
    const biome = getBiomeForMap(mapId);

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#070c18';
    ctx.fillRect(0, 0, width, height);

    const pad = 6;
    const availW = width - pad * 2;
    const availH = height - pad * 2;
    const cell = Math.max(2, Math.min(availW / game.width, availH / game.height));
    const mapPxW = cell * game.width;
    const mapPxH = cell * game.height;
    const ox = Math.floor((width - mapPxW) / 2);
    const oy = Math.floor((height - mapPxH) / 2);

    // Subtle map frame
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(ox - 2, oy - 2, Math.ceil(mapPxW) + 4, Math.ceil(mapPxH) + 4);

    for (let y = 0; y < game.height; y++) {
      for (let x = 0; x < game.width; x++) {
        const tile = game.tiles[y][x];
        let color = biome.plainsBase;
        if (tile.owner === 'solaria') {
          color = tile.terrain === 'citadel' ? '#93c5fd' : '#2563eb';
        } else if (tile.owner === 'ironhold') {
          color = tile.terrain === 'citadel' ? '#fca5a5' : '#dc2626';
        } else {
          switch (tile.terrain) {
            case 'plains':
              color = biome.plainsBase;
              break;
            case 'woods':
              color = biome.treeLeafDark;
              break;
            case 'mountain':
              color = biome.mountainRock;
              break;
            case 'road':
              color = biome.roadBase;
              break;
            case 'bridge':
              color = '#b45309';
              break;
            case 'river':
            case 'sea':
              color = biome.waterBase;
              break;
            case 'reef':
              color = '#0c4a6e';
              break;
            case 'shoal':
              color = '#fde68a';
              break;
            case 'wall':
              color = '#475569';
              break;
            case 'gate':
              color = '#f59e0b';
              break;
            case 'village':
              color = '#fef08a';
              break;
            case 'barracks':
              color = '#94a3b8';
              break;
            case 'aerie':
              color = '#a78bfa';
              break;
            case 'harbor':
              color = '#38bdf8';
              break;
            case 'war_shrine':
              color = '#fb7185';
              break;
            case 'aegis_shrine':
              color = '#60a5fa';
              break;
            case 'sun_shrine':
              color = '#fde047';
              break;
            case 'waygate':
              color = '#22d3ee';
              break;
            case 'cursed_bog':
              color = '#6b21a8';
              break;
            case 'citadel':
              color = '#e2e8f0';
              break;
          }
        }
        ctx.fillStyle = color;
        ctx.fillRect(
          Math.floor(ox + x * cell),
          Math.floor(oy + y * cell),
          Math.ceil(cell),
          Math.ceil(cell)
        );
      }
    }

    // Starting units & Hero gold pips
    for (const u of game.units) {
      const ux = ox + (u.x + 0.5) * cell;
      const uy = oy + (u.y + 0.5) * cell;
      ctx.fillStyle = u.heroId
        ? '#facc15'
        : u.owner === 'solaria'
          ? '#e0f2fe'
          : '#fecaca';
      const r = u.heroId ? Math.max(2.2, cell * 0.42) : Math.max(1.4, cell * 0.28);
      ctx.beginPath();
      ctx.arc(ux, uy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [mapId, width, height]);

  return <canvas ref={ref} width={width} height={height} className={className} />;
}
