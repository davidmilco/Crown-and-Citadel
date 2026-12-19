import { useEffect, useRef } from 'react';
import {
  chroniclesManhattan,
  computeChroniclesReachable,
  findChroniclesPath,
  getAreaCoords,
} from '@/engine/chronicles/engine';
import { CHRONICLES_SKILLS } from '@/engine/chronicles/roster';
import type {
  ChroniclesBattleState,
  ChroniclesBiome,
  ChroniclesCoord,
  ChroniclesTerrain,
  ChroniclesUnit,
} from '@/engine/chronicles/types';
import type { ChroniclesEnemyTelegraph, ChroniclesMoveAnim } from '@/store/chroniclesStore';
import { getChroniclesSpriteKey } from '@/ui/chronicles/chroniclesSprites';

const CELL = 54;

const BIOME_CUSTOM_TILES: Record<ChroniclesBiome, Set<ChroniclesTerrain>> = {
  heartland: new Set(),
  coast: new Set(['plains', 'woods', 'hill', 'road', 'water', 'ruins']),
  canyon: new Set(['plains', 'hill', 'ruins', 'woods']),
  alpine: new Set(['plains', 'road', 'woods', 'water', 'hill', 'ruins']),
  obsidian: new Set(['plains', 'road', 'water', 'wall', 'hill', 'ruins']),
  interior: new Set(['plains', 'road', 'ruins', 'wall']),
  jungle: new Set(['plains', 'woods', 'road', 'water', 'hill', 'ruins']),
  coral: new Set(['plains', 'water', 'road', 'ruins', 'hill', 'woods']),
  sky: new Set(['plains', 'water', 'road', 'hill', 'ruins', 'woods']),
  eclipse: new Set(['plains', 'water', 'road', 'hill', 'ruins', 'woods']),
};

const BIOME_OVERLAY_TINT: Record<ChroniclesBiome, string | null> = {
  heartland: null,
  coast: null,
  canyon: 'rgba(194, 65, 12, 0.24)',
  alpine: 'rgba(186, 230, 253, 0.14)',
  obsidian: 'rgba(69, 10, 10, 0.18)',
  interior: null,
  jungle: 'rgba(20, 83, 45, 0.14)',
  coral: 'rgba(13, 148, 136, 0.14)',
  sky: 'rgba(254, 240, 138, 0.1)',
  eclipse: 'rgba(88, 28, 135, 0.18)',
};

const spriteCache = new Map<string, HTMLImageElement | 'failed'>();
const terrainTileCache = new Map<string, HTMLImageElement | 'failed'>();

function loadTileUrl(url: string): HTMLImageElement | null {
  const cached = terrainTileCache.get(url);
  if (cached === 'failed') return null;
  if (cached) return cached.complete && cached.naturalWidth > 0 ? cached : null;
  const img = new Image();
  img.src = url;
  img.onerror = () => terrainTileCache.set(url, 'failed');
  terrainTileCache.set(url, img);
  return null;
}

function getChroniclesWallTileImage(
  biome: ChroniclesBiome,
  hasN: boolean,
  hasS: boolean,
  hasW: boolean,
  hasE: boolean
): { img: HTMLImageElement | null; isCustomBiomeTile: boolean } {
  if (biome === 'interior') {
    const indoor = loadTileUrl('./chronicles/tiles/interior/wall.png');
    if (indoor) return { img: indoor, isCustomBiomeTile: true };
  }
  const prefix =
    biome === 'canyon' ||
    biome === 'alpine' ||
    biome === 'obsidian' ||
    biome === 'jungle' ||
    biome === 'coral' ||
    biome === 'sky' ||
    biome === 'eclipse'
      ? biome
      : 'wall';

  let piece: 'h' | 'v' | 'tower' | 'solid';
  if (hasN && hasS && hasW && hasE) {
    piece = 'solid';
  } else if (((hasN || hasS) && (hasW || hasE)) || (!hasN && !hasS && !hasW && !hasE)) {
    piece = 'tower';
  } else if (hasN || hasS) {
    piece = 'v';
  } else {
    piece = 'h';
  }

  const kitImg = loadTileUrl(`./chronicles/tiles/walls/${prefix}_${piece}.png`);
  if (kitImg) return { img: kitImg, isCustomBiomeTile: true };
  return { img: loadTileUrl('./chronicles/tiles/wall.png'), isCustomBiomeTile: false };
}

function getChroniclesTerrainImage(
  biome: ChroniclesBiome,
  terrain: ChroniclesTerrain
): { img: HTMLImageElement | null; isCustomBiomeTile: boolean } {
  if (terrain === 'bridge') {
    if (biome === 'jungle') {
      const jungleBridge = loadTileUrl('./chronicles/tiles/bridge_jungle.png');
      if (jungleBridge) return { img: jungleBridge, isCustomBiomeTile: true };
    }
    if (biome === 'sky' || biome === 'interior' || biome === 'coral') {
      const marble = loadTileUrl('./chronicles/tiles/bridge_marble.png');
      if (marble) return { img: marble, isCustomBiomeTile: true };
    }
    if (biome === 'obsidian' || biome === 'eclipse') {
      const obs = loadTileUrl('./chronicles/tiles/bridge_obsidian.png');
      if (obs) return { img: obs, isCustomBiomeTile: true };
    }
  }
  if (BIOME_CUSTOM_TILES[biome]?.has(terrain)) {
    const custom = loadTileUrl(`./chronicles/tiles/${biome}/${terrain}.png`);
    if (custom) return { img: custom, isCustomBiomeTile: true };
  }
  return { img: loadTileUrl(`./chronicles/tiles/${terrain}.png`), isCustomBiomeTile: false };
}

function getChroniclesSpriteImage(
  u: ChroniclesUnit,
  biome: ChroniclesBiome,
  book?: 1 | 2 | 3
): HTMLImageElement | null {
  const key = getChroniclesSpriteKey(u, biome, book);
  if (!key) return null;
  const cached = spriteCache.get(key);
  if (cached === 'failed') return null;
  if (cached) return cached.complete && cached.naturalWidth > 0 ? cached : null;
  const img = new Image();
  img.src = `./chronicles/sprites/${key}.png`;
  img.onerror = () => spriteCache.set(key, 'failed');
  spriteCache.set(key, img);
  return null;
}

interface ChroniclesMapCanvasProps {
  battle: ChroniclesBattleState;
  stagedMove: ChroniclesCoord | null;
  moveAnim: ChroniclesMoveAnim | null;
  enemyTelegraph?: ChroniclesEnemyTelegraph | null;
  actionMode: 'move' | 'menu' | 'attack' | 'skill';
  selectedSkillId: string | null;
  hoveredCoord: ChroniclesCoord | null;
  onHoverCoord: (coord: ChroniclesCoord | null) => void;
  onClickTile: (coord: ChroniclesCoord) => void;
}

/**
 * Draws a crisp 16-bit Shining Force-inspired standing RPG sprite on the tactical grid
 * with distinct class silhouettes, weapons, capes, wings, and promoted gold trim!
 */
function drawRpgMapSprite(
  ctx: CanvasRenderingContext2D,
  u: ChroniclesUnit,
  cx: number,
  cy: number,
  now: number,
  isMoving: boolean
): void {
  const walkSwing = isMoving ? Math.sin(now / 55) * 4 : Math.sin(now / 360 + cx) * 1;
  const isParty = u.faction === 'party';
  const primary = u.accentColor;
  const trim = u.promoted || u.isLeader ? '#fde047' : isParty ? '#e2e8f0' : '#fca5a5';
  const skin = u.enemyArchetype === 'boss' ? '#cbd5e1' : '#fed7aa';

  ctx.save();
  ctx.translate(cx, cy);

  // Flying wings (Percy / Wyverns)
  if (u.flying) {
    const flap = Math.sin(now / 150 + cx) * 5;
    ctx.fillStyle = isParty ? '#f8fafc' : '#9d174d';
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.lineTo(-22, -12 + flap);
    ctx.lineTo(-16, 4 + flap * 0.5);
    ctx.closePath();
    ctx.moveTo(4, -2);
    ctx.lineTo(22, -12 + flap);
    ctx.lineTo(16, 4 + flap * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Flowing cloak / cape behind body
  ctx.fillStyle = isParty ? primary : '#7f1d1d';
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.lineTo(-12 - walkSwing * 0.4, 13);
  ctx.lineTo(12 - walkSwing * 0.4, 13);
  ctx.lineTo(8, -4);
  ctx.closePath();
  ctx.fill();

  // Legs / mount
  if (u.heroId === 'tilly') {
    // Cavalry warhorse silhouette
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-13, 3, 26, 9);
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(-10, 4, 20, 5);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-11, 12, 4, 6 + walkSwing * 0.4);
    ctx.fillRect(7, 12, 4, 6 - walkSwing * 0.4);
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-6, 9, 4, 7 + walkSwing * 0.4);
    ctx.fillRect(2, 9, 4, 7 - walkSwing * 0.4);
  }

  // Torso / armor tunic
  const bodyW = u.heroId === 'bram' || u.isBoss ? 18 : 14;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-bodyW / 2 - 1, -5, bodyW + 2, 16);
  ctx.fillStyle = primary;
  ctx.fillRect(-bodyW / 2, -4, bodyW, 14);
  // Belt / chest trim
  ctx.fillStyle = trim;
  ctx.fillRect(-bodyW / 2, 5, bodyW, 2.5);

  // Head & hair/helm
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, -11, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -10.5, 6.2, 0, Math.PI * 2);
  ctx.fill();

  // Class headgear / hair
  if (u.heroId === 'mona' || u.heroId === 'aldric' || u.enemyArchetype === 'mage') {
    // Pointed mage hood / wizard hat
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(-9, -12);
    ctx.lineTo(0, -23);
    ctx.lineTo(9, -12);
    ctx.closePath();
    ctx.fill();
  } else if (u.heroId === 'wren' || u.heroId === 'garrick' || u.enemyArchetype === 'knight' || u.isBoss) {
    // Knight crest helm
    ctx.fillStyle = u.isBoss ? '#dc2626' : '#94a3b8';
    ctx.fillRect(-7, -18, 14, 7);
    ctx.fillStyle = trim;
    ctx.fillRect(-2, -22, 4, 6);
  } else {
    // Hair crown
    ctx.fillStyle =
      u.heroId === 'sera'
        ? '#b45309'
        : u.heroId === 'lyra'
          ? '#e0f2fe'
          : u.heroId === 'bram'
            ? '#78350f'
            : u.heroId === 'rowan'
              ? '#1e293b'
              : '#7c2d12';
    ctx.beginPath();
    ctx.arc(0, -13, 6.8, Math.PI, 0);
    ctx.fill();
  }

  // Distinct Class Weapon Silhouette (Right hand)
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.2;
  if (u.heroId === 'mona' || u.heroId === 'sera' || u.heroId === 'aldric' || u.enemyArchetype === 'mage') {
    // Glowing arcane / healing staff
    ctx.fillStyle = '#78350f';
    ctx.fillRect(9, -16, 3, 28);
    ctx.fillStyle = u.heroId === 'sera' ? '#fde047' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(10.5, -17, 4.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (u.heroId === 'rowan' || u.enemyArchetype === 'archer') {
    // Longbow arc
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(10, 0, 11, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
  } else if (u.heroId === 'bram') {
    // Massive twin-edged battleaxe
    ctx.fillStyle = '#78350f';
    ctx.fillRect(10, -18, 3, 28);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(5, -18, 13, 8);
  } else if (u.heroId === 'tilly') {
    // Long cavalry lance
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(9, -22, 3, 30);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(10.5, -26);
    ctx.lineTo(14, -19);
    ctx.lineTo(7, -19);
    ctx.closePath();
    ctx.fill();
  } else {
    // Gleaming sword / rapier
    ctx.fillStyle = u.heroId === 'lyra' ? '#7dd3fc' : '#f1f5f9';
    ctx.fillRect(9, -17, 3, 19);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(6, 1, 9, 2.5);
  }

  // Left-hand shield for Wren / Kaelen / Knights / Bosses
  if (u.heroId === 'wren' || u.heroId === 'kaelen' || u.heroId === 'garrick' || u.enemyArchetype === 'knight') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-14, -4, 9, 13);
    ctx.fillStyle = trim;
    ctx.fillRect(-13, -3, 7, 11);
  }

  ctx.restore();
}

export function ChroniclesMapCanvas({
  battle,
  stagedMove,
  moveAnim,
  enemyTelegraph,
  actionMode,
  selectedSkillId,
  hoveredCoord,
  onHoverCoord,
  onClickTile,
}: ChroniclesMapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = battle.width * CELL;
      const h = battle.height * CELL;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      // 1. Draw lush 16-bit HD-2D pixel-art terrain tiles (with procedural fallback while loading)
      for (let y = 0; y < battle.height; y++) {
        for (let x = 0; x < battle.width; x++) {
          const tile = battle.tiles[y][x];
          const px = x * CELL;
          const py = y * CELL;
          const checker = (x + y) % 2 === 0;
          const hasWallN = battle.tiles[y - 1]?.[x]?.terrain === 'wall';
          const hasWallS = battle.tiles[y + 1]?.[x]?.terrain === 'wall';
          const hasWallW = battle.tiles[y]?.[x - 1]?.terrain === 'wall';
          const hasWallE = battle.tiles[y]?.[x + 1]?.terrain === 'wall';

          const { img: tileImg, isCustomBiomeTile } =
            tile.terrain === 'wall'
              ? getChroniclesWallTileImage(battle.biome, hasWallN, hasWallS, hasWallW, hasWallE)
              : getChroniclesTerrainImage(battle.biome, tile.terrain);

          if (tileImg) {
            // Auto-orient bridges vertically whenever they span North-South across water (including 2-4 tile wide gangplanks!)
            const isWaterOrBridge = (tx: number, ty: number) => {
              const t = battle.tiles[ty]?.[tx]?.terrain;
              return t === 'water' || t === 'bridge';
            };
            const landN = Boolean(battle.tiles[y - 1]?.[x] && !isWaterOrBridge(x, y - 1));
            const landS = Boolean(battle.tiles[y + 1]?.[x] && !isWaterOrBridge(x, y + 1));
            const landW = Boolean(battle.tiles[y]?.[x - 1] && !isWaterOrBridge(x - 1, y));
            const landE = Boolean(battle.tiles[y]?.[x + 1] && !isWaterOrBridge(x + 1, y));
            const isVerticalBridge =
              tile.terrain === 'bridge' &&
              !landW &&
              !landE &&
              (landN ||
                landS ||
                battle.tiles[y]?.[x - 1]?.terrain === 'water' ||
                battle.tiles[y]?.[x + 1]?.terrain === 'water');

            // Auto-orient indoor royal carpet horizontally & coastal boardwalks vertically when their run demands it!
            let rotateRoad90 = false;
            if ((battle.biome === 'interior' || battle.biome === 'coast') && tile.terrain === 'road') {
              const isRoadRun = (tx: number, ty: number) => {
                const t = battle.tiles[ty]?.[tx]?.terrain;
                return t === 'road' || t === 'shrine' || t === 'bridge';
              };
              let runX = 1;
              for (let dx = 1; isRoadRun(x - dx, y); dx++) runX++;
              for (let dx = 1; isRoadRun(x + dx, y); dx++) runX++;
              let runY = 1;
              for (let dy = 1; isRoadRun(x, y - dy); dy++) runY++;
              for (let dy = 1; isRoadRun(x, y + dy); dy++) runY++;
              rotateRoad90 = battle.biome === 'interior' ? runX > runY : runY > runX;
            }

            if (isVerticalBridge || rotateRoad90) {
              ctx.save();
              ctx.translate(px + CELL / 2, py + CELL / 2);
              ctx.rotate(Math.PI / 2);
              ctx.drawImage(tileImg, -CELL / 2, -CELL / 2, CELL, CELL);
              ctx.restore();
            } else {
              ctx.drawImage(tileImg, px, py, CELL, CELL);
            }

            // Crisp 3D wall/hill bevel & south-edge drop shadow so walls & ridges pop above walkable floor!
            if (tile.terrain === 'wall') {
              ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
              ctx.fillRect(px, py, CELL, 3);
              ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
              ctx.fillRect(px, py + CELL - 4, CELL, 4);
            } else if (battle.tiles[y - 1]?.[x]?.terrain === 'wall') {
              ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
              ctx.fillRect(px, py, CELL, 7);
            } else if (
              battle.tiles[y - 1]?.[x]?.terrain === 'hill' &&
              tile.terrain !== 'hill' &&
              tile.terrain !== 'water'
            ) {
              ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
              ctx.fillRect(px, py, CELL, 5);
            }

            // Atmospheric biome color grading only on fallback tiles that don't have dedicated biome art
            const biomeTint = !isCustomBiomeTile ? BIOME_OVERLAY_TINT[battle.biome] : null;
            if (biomeTint && tile.terrain !== 'shrine') {
              ctx.fillStyle = biomeTint;
              ctx.fillRect(px, py, CELL, CELL);
            }

            // Subtle living shimmer on Healing Shrines & Water + animated Shoreline Foam / Lava Rim transitions!
            if (tile.terrain === 'shrine') {
              const pulse = 0.22 + Math.sin(now / 280 + x + y) * 0.14;
              ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
              ctx.beginPath();
              ctx.arc(px + CELL / 2, py + CELL / 2, 18, 0, Math.PI * 2);
              ctx.fill();
            } else if (tile.terrain === 'water') {
              const isLava = battle.biome === 'obsidian';
              const isVoid = battle.biome === 'eclipse';
              const shimmer = 0.08 + Math.sin(now / 520 + x * 0.9 + y * 1.1) * 0.06;
              ctx.fillStyle = isLava
                ? `rgba(251, 146, 60, ${shimmer * 1.3})`
                : isVoid
                  ? `rgba(192, 132, 252, ${shimmer})`
                  : `rgba(186, 230, 253, ${shimmer})`;
              ctx.fillRect(px, py, CELL, CELL);

              // Neighbor-aware shoreline foam / volcanic rim along every water <-> land edge
              const edgeColor = isLava
                ? `rgba(251, 146, 60, ${(0.28 + shimmer * 1.5).toFixed(2)})`
                : isVoid
                  ? `rgba(167, 139, 250, ${(0.24 + shimmer).toFixed(2)})`
                  : `rgba(224, 242, 254, ${(0.26 + shimmer * 1.4).toFixed(2)})`;
              const isSolidLand = (tx: number, ty: number) => {
                const t = battle.tiles[ty]?.[tx]?.terrain;
                return Boolean(t && t !== 'water' && t !== 'bridge');
              };
              ctx.fillStyle = edgeColor;
              if (isSolidLand(x, y - 1)) ctx.fillRect(px, py, CELL, 4);
              if (isSolidLand(x, y + 1)) ctx.fillRect(px, py + CELL - 4, CELL, 4);
              if (isSolidLand(x - 1, y)) ctx.fillRect(px, py, 4, CELL);
              if (isSolidLand(x + 1, y)) ctx.fillRect(px + CELL - 4, py, 4, CELL);
            }
          } else {
            switch (tile.terrain) {
              case 'plains':
                ctx.fillStyle = checker ? '#4d7c0f' : '#45700d';
                ctx.fillRect(px, py, CELL, CELL);
                break;
              case 'road':
                ctx.fillStyle = checker ? '#b8a07a' : '#ad9570';
                ctx.fillRect(px, py, CELL, CELL);
                break;
              case 'bridge':
                ctx.fillStyle = '#92400e';
                ctx.fillRect(px, py, CELL, CELL);
                break;
              case 'woods':
                ctx.fillStyle = '#365314';
                ctx.fillRect(px, py, CELL, CELL);
                break;
              case 'hill':
                ctx.fillStyle = '#57534e';
                ctx.fillRect(px, py, CELL, CELL);
                break;
              case 'ruins':
                ctx.fillStyle = '#475569';
                ctx.fillRect(px, py, CELL, CELL);
                break;
              case 'shrine':
                ctx.fillStyle = '#3f6212';
                ctx.fillRect(px, py, CELL, CELL);
                break;
              case 'water':
                ctx.fillStyle = '#0369a1';
                ctx.fillRect(px, py, CELL, CELL);
                break;
              case 'wall':
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(px, py, CELL, CELL);
                break;
            }
          }

          ctx.strokeStyle = 'rgba(15, 23, 42, 0.24)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, CELL - 1, CELL - 1);
        }
      }

      // 1b. Draw Map Treasure Chests & Seize Goal Banner
      const chestTileImg = loadTileUrl('./chronicles/tiles/town/chest.png');
      const bannerTileImg = loadTileUrl('./chronicles/tiles/town/banner.png');
      for (const ch of battle.chests) {
        if (ch.opened) continue;
        const cx = ch.x * CELL;
        const cy = ch.y * CELL;
        if (chestTileImg) {
          ctx.drawImage(chestTileImg, cx + 4, cy + 4, CELL - 8, CELL - 8);
        } else {
          ctx.fillStyle = '#92400e';
          ctx.fillRect(cx + 12, cy + 16, CELL - 24, CELL - 26);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(cx + 12, cy + 16, CELL - 24, CELL - 26);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(cx + CELL / 2 - 3, cy + 25, 6, 6);
        }
      }
      if (battle.objective === 'seize' && battle.seizeCoord) {
        const sx = battle.seizeCoord.x * CELL;
        const sy = battle.seizeCoord.y * CELL;
        const pulse = 0.55 + Math.sin(now / 220) * 0.35;
        if (bannerTileImg) {
          ctx.drawImage(bannerTileImg, sx + 2, sy + 2, CELL - 4, CELL - 4);
        }
        ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(sx + 3, sy + 3, CELL - 6, CELL - 6);
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('⚑ GOAL', sx + CELL / 2, sy + 14);
      }

      const activeUnit = battle.units.find((u) => u.id === battle.activeUnitId && u.hp > 0);
      const origin = stagedMove ?? (activeUnit ? { x: activeUnit.x, y: activeUnit.y } : null);

      // 2. Movement / Attack / Skill Range Overlays + Path Preview Line
      if (activeUnit && activeUnit.faction === 'party' && battle.status === 'active') {
        if (actionMode === 'move' || actionMode === 'menu') {
          const reach = computeChroniclesReachable(battle, activeUnit);
          for (const c of reach) {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.3)';
            ctx.fillRect(c.x * CELL + 2, c.y * CELL + 2, CELL - 4, CELL - 4);
            ctx.strokeStyle = 'rgba(186, 230, 253, 0.78)';
            ctx.lineWidth = 1.8;
            ctx.strokeRect(c.x * CELL + 3, c.y * CELL + 3, CELL - 6, CELL - 6);
          }
          // Golden path preview arrow when hovering a reachable tile
          if (
            hoveredCoord &&
            reach.some((c) => c.x === hoveredCoord.x && c.y === hoveredCoord.y) &&
            (hoveredCoord.x !== activeUnit.x || hoveredCoord.y !== activeUnit.y)
          ) {
            const path = findChroniclesPath(battle, activeUnit, hoveredCoord);
            if (path.length > 1) {
              ctx.save();
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 4;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.setLineDash([6, 4]);
              ctx.beginPath();
              ctx.moveTo(path[0].x * CELL + CELL / 2, path[0].y * CELL + CELL / 2);
              for (let i = 1; i < path.length; i++) {
                ctx.lineTo(path[i].x * CELL + CELL / 2, path[i].y * CELL + CELL / 2);
              }
              ctx.stroke();
              ctx.restore();
            }
          }
        } else if (actionMode === 'attack' && origin) {
          for (let y = 0; y < battle.height; y++) {
            for (let x = 0; x < battle.width; x++) {
              const d = chroniclesManhattan(origin, { x, y });
              if (d >= activeUnit.minRange && d <= activeUnit.maxRange) {
                ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
                ctx.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
                ctx.strokeStyle = '#f87171';
                ctx.lineWidth = 2;
                ctx.strokeRect(x * CELL + 3, y * CELL + 3, CELL - 6, CELL - 6);
              }
            }
          }
        } else if (actionMode === 'skill' && selectedSkillId && origin) {
          const sk = CHRONICLES_SKILLS[selectedSkillId];
          if (sk) {
            const isAlly = sk.targetKind !== 'enemy';
            for (let y = 0; y < battle.height; y++) {
              for (let x = 0; x < battle.width; x++) {
                const d = chroniclesManhattan(origin, { x, y });
                if (d >= sk.minRange && d <= sk.maxRange) {
                  ctx.fillStyle = isAlly
                    ? 'rgba(34, 197, 94, 0.3)'
                    : 'rgba(168, 85, 247, 0.32)';
                  ctx.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
                }
              }
            }
            if (sk.area === 'ring8') {
              // Always preview the full 360° 8-tile ring around the hero!
              const ringArea = getAreaCoords(battle, origin, 'ring8', origin);
              const pulse = 0.45 + Math.sin(now / 170) * 0.18;
              for (const ac of ringArea) {
                ctx.fillStyle = `rgba(251, 146, 60, ${pulse})`;
                ctx.fillRect(ac.x * CELL + 2, ac.y * CELL + 2, CELL - 4, CELL - 4);
                ctx.strokeStyle = '#fde047';
                ctx.lineWidth = 2.5;
                ctx.strokeRect(ac.x * CELL + 3, ac.y * CELL + 3, CELL - 6, CELL - 6);
              }
            } else if (hoveredCoord) {
              const dist = chroniclesManhattan(origin, hoveredCoord);
              const hasEnemyAtHover = battle.units.some(
                (u) => u.hp > 0 && u.faction === 'enemy' && u.x === hoveredCoord.x && u.y === hoveredCoord.y
              );
              if (dist >= sk.minRange && dist <= sk.maxRange && (isAlly || hasEnemyAtHover)) {
                const area = getAreaCoords(battle, hoveredCoord, sk.area, origin);
                const pulse = 0.45 + Math.sin(now / 170) * 0.18;
                for (const ac of area) {
                  const splashDist = chroniclesManhattan(hoveredCoord, ac);
                  const alphaScale =
                    !isAlly && (sk.area === 'cross' || sk.area === 'diamond')
                      ? splashDist === 0
                        ? 1.0
                        : splashDist === 1
                          ? 0.72
                          : 0.48
                      : 1.0;
                  ctx.fillStyle = isAlly
                    ? `rgba(74, 222, 128, ${pulse})`
                    : `rgba(251, 146, 60, ${(pulse * alphaScale).toFixed(2)})`;
                  ctx.fillRect(ac.x * CELL + 2, ac.y * CELL + 2, CELL - 4, CELL - 4);
                  ctx.strokeStyle = isAlly ? '#bbf7d0' : splashDist === 0 ? '#fef08a' : '#fdba74';
                  ctx.lineWidth = splashDist === 0 ? 2.8 : 1.8;
                  ctx.strokeRect(ac.x * CELL + 3, ac.y * CELL + 3, CELL - 6, CELL - 6);
                }
              }
            }
          }
        }
      }

      // 3. Draw Standing 16-Bit RPG Units with smooth hop-march & HP bars
      for (const u of battle.units) {
        if (u.hp <= 0) continue;
        let drawX =
          enemyTelegraph && enemyTelegraph.actorId === u.id
            ? enemyTelegraph.origin.x
            : activeUnit && u.id === activeUnit.id && stagedMove
              ? stagedMove.x
              : u.x;
        let drawY =
          enemyTelegraph && enemyTelegraph.actorId === u.id
            ? enemyTelegraph.origin.y
            : activeUnit && u.id === activeUnit.id && stagedMove
              ? stagedMove.y
              : u.y;
        let hopOffset = 0;
        let isMoving = false;

        if (moveAnim && moveAnim.unitId === u.id && moveAnim.path.length > 1) {
          const elapsed = Math.max(0, now - moveAnim.startedAt);
          const totalSteps = moveAnim.path.length - 1;
          const progressSteps = Math.min(totalSteps, elapsed / moveAnim.msPerStep);
          const segIdx = Math.min(totalSteps - 1, Math.floor(progressSteps));
          const segT = progressSteps - segIdx;
          const p0 = moveAnim.path[segIdx];
          const p1 = moveAnim.path[segIdx + 1];
          drawX = p0.x + (p1.x - p0.x) * segT;
          drawY = p0.y + (p1.y - p0.y) * segT;
          isMoving = progressSteps < totalSteps;
          hopOffset = isMoving ? Math.sin(segT * Math.PI) * 8 : 0;
        }

        const cx = drawX * CELL + CELL / 2;
        const bob = Math.sin(now / 280 + drawX + drawY) * (u.flying ? 3.5 : 1.2);
        const cy = drawY * CELL + CELL / 2 + bob - hopOffset;
        const isActive = activeUnit?.id === u.id;

        // Ground shadow (or animated water-ripple ring for amphibious units swimming in deep water!)
        const underTile = battle.tiles[Math.round(drawY)]?.[Math.round(drawX)]?.terrain;
        if (u.amphibious && underTile === 'water') {
          const ripple = (now / 600) % 1;
          ctx.strokeStyle = `rgba(125, 211, 252, ${(0.85 - ripple * 0.6).toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(cx, drawY * CELL + CELL - 10, 12 + ripple * 9, 4 + ripple * 3, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
          ctx.beginPath();
          ctx.ellipse(cx, drawY * CELL + CELL - 10, 14, 5, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Active unit pulsing gold floor ring
        if (isActive) {
          const glow = 0.65 + Math.sin(now / 180) * 0.35;
          ctx.strokeStyle = `rgba(250, 204, 21, ${glow})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(cx, drawY * CELL + CELL - 11, 19, 8, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Standing RPG sprite (prefer custom 16-bit HD-2D PNG when available)
        const spriteImg = getChroniclesSpriteImage(u, battle.biome, battle.book);
        if (spriteImg) {
          const drawSize = Math.round(CELL * 1.12);
          const tilt = isMoving ? Math.sin(now / 55) * 0.08 : 0;
          ctx.save();
          ctx.translate(cx, drawY * CELL + CELL - 7 - hopOffset + bob * 0.5);
          if (tilt !== 0) ctx.rotate(tilt);
          ctx.drawImage(spriteImg, -drawSize / 2, -drawSize + 4, drawSize, drawSize);
          ctx.restore();
        } else {
          drawRpgMapSprite(ctx, u, cx, cy, now, isMoving);
        }

        // Crisp HP bar at bottom of tile
        const barW = CELL - 12;
        const barX = drawX * CELL + 6;
        const barY = drawY * CELL + CELL - 7;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(barX - 1, barY - 1, barW + 2, 6);
        const hpRatio = Math.max(0, Math.min(1, u.hp / u.maxHp));
        ctx.fillStyle =
          u.faction === 'party'
            ? hpRatio > 0.35
              ? '#4ade80'
              : '#facc15'
            : '#ef4444';
        ctx.fillRect(barX, barY, Math.round(barW * hpRatio), 4);

        // Leader / Boss crest
        if (u.isLeader || u.isBoss) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(drawX * CELL + CELL - 9, drawY * CELL + 9, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = u.isLeader ? '#fde047' : '#f97316';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(u.isLeader ? '★' : '👑', drawX * CELL + CELL - 9, drawY * CELL + 9.5);
        }
      }

      // 3.5. Shining Force-style Enemy Spell / Ranged Attack Telegraph Reticle!
      if (enemyTelegraph) {
        const elPalette: Record<
          ChroniclesEnemyTelegraph['element'],
          { fill: string; stroke: string; bright: string; icon: string }
        > = {
          fire: { fill: '249, 115, 22', stroke: '#f97316', bright: '#fef08a', icon: '🔥' },
          ice: { fill: '56, 189, 248', stroke: '#38bdf8', bright: '#e0f2fe', icon: '❄️' },
          lightning: { fill: '250, 204, 21', stroke: '#facc15', bright: '#fef9c3', icon: '⚡' },
          holy: { fill: '232, 121, 249', stroke: '#e879f9', bright: '#fae8ff', icon: '✦' },
          wind: { fill: '52, 211, 153', stroke: '#34d399', bright: '#d1fae5', icon: '🌪' },
          physical: { fill: '239, 68, 68', stroke: '#ef4444', bright: '#fecaca', icon: '🏹' },
        };
        const pal = elPalette[enemyTelegraph.element] ?? elPalette.physical;
        const pulse = 0.5 + Math.sin(now / 95) * 0.22;

        // AoE tile highlights (epicenter bright, outer splash rings tapered)
        for (const ac of enemyTelegraph.areaCoords) {
          const dist = chroniclesManhattan(enemyTelegraph.targetCoord, ac);
          const alphaScale = dist === 0 ? 1.0 : dist === 1 ? 0.72 : 0.48;
          ctx.fillStyle = `rgba(${pal.fill}, ${(pulse * alphaScale).toFixed(2)})`;
          ctx.fillRect(ac.x * CELL + 2, ac.y * CELL + 2, CELL - 4, CELL - 4);
          ctx.strokeStyle = dist === 0 ? pal.bright : pal.stroke;
          ctx.lineWidth = dist === 0 ? 2.8 : 1.8;
          ctx.strokeRect(ac.x * CELL + 3, ac.y * CELL + 3, CELL - 6, CELL - 6);
        }

        // Animated dashed aiming beam from caster/archer to target epicenter
        const ox = enemyTelegraph.origin.x * CELL + CELL / 2;
        const oy = enemyTelegraph.origin.y * CELL + CELL / 2;
        const tx = enemyTelegraph.targetCoord.x * CELL + CELL / 2;
        const ty = enemyTelegraph.targetCoord.y * CELL + CELL / 2;
        ctx.save();
        ctx.strokeStyle = pal.bright;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -(now / 28);
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();

        // Spinning Shining Force target reticle locked on epicenter
        ctx.save();
        ctx.translate(tx, ty);
        const rot = now / 320;
        const reticleR = 20 + Math.sin(now / 110) * 2.5;
        ctx.rotate(rot);
        ctx.strokeStyle = pal.bright;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, reticleR, 0, Math.PI * 2);
        ctx.stroke();
        // 4 cardinal crosshair ticks
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (reticleR - 7), Math.sin(a) * (reticleR - 7));
          ctx.lineTo(Math.cos(a) * (reticleR + 6), Math.sin(a) * (reticleR + 6));
          ctx.stroke();
        }
        ctx.restore();

        // Floating spell / ranged-attack banner pill clamped inside canvas
        const bannerText = `${pal.icon} ${enemyTelegraph.label}`;
        ctx.save();
        ctx.font = 'bold 12px sans-serif';
        const pillW = ctx.measureText(bannerText).width + 18;
        const pillH = 22;
        const pillX = Math.max(6, Math.min(w - pillW - 6, tx - pillW / 2));
        const pillY = Math.max(6, ty - CELL * 0.78 - pillH / 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, 6);
        ctx.fill();
        ctx.strokeStyle = pal.stroke;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = pal.bright;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bannerText, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
        ctx.restore();
      }

      // 4. Hover cursor
      if (hoveredCoord) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(
          hoveredCoord.x * CELL + 2,
          hoveredCoord.y * CELL + 2,
          CELL - 4,
          CELL - 4
        );
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [battle, stagedMove, moveAnim, enemyTelegraph, actionMode, selectedSkillId, hoveredCoord]);

  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  function getCoordFromPoint(clientX: number, clientY: number): ChroniclesCoord | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.floor(((clientX - rect.left) * scaleX) / CELL);
    const y = Math.floor(((clientY - rect.top) * scaleY) / CELL);
    if (x < 0 || y < 0 || x >= battle.width || y >= battle.height) return null;
    return { x, y };
  }

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: battle.width * CELL,
        height: battle.height * CELL,
        flexShrink: 0,
        borderRadius: 10,
        border: '2px solid rgba(250, 204, 21, 0.35)',
        boxShadow: '0 14px 40px rgba(0, 0, 0, 0.6)',
        cursor: 'pointer',
        display: 'block',
        touchAction: 'pan-x pan-y',
      }}
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') onHoverCoord(getCoordFromPoint(e.clientX, e.clientY));
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') onHoverCoord(null);
      }}
      onPointerDown={(e) => {
        pointerStart.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const start = pointerStart.current;
        pointerStart.current = null;
        if (!start) return;
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) return;
        const c = getCoordFromPoint(e.clientX, e.clientY);
        if (!c) return;
        onHoverCoord(c);
        onClickTile(c);
      }}
    />
  );
}
