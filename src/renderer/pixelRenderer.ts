import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import {
  displayedHp,
  getAttackableEnemyGates,
  getAttackableEnemyUnits,
  getHealableAllies,
} from '@/engine/combat';
import {
  getCommandAuraCoverage,
  getCoveringHeroes,
  getGaleSwoopTarget,
} from '@/engine/heroes';
import { computeVisibleTiles, isUnitVisibleToRealm } from '@/engine/visibility';
import { BASE_DAMAGE } from '@/data/units';
import {
  computeDangerZone,
  computeUnitThreatZones,
  getDismountableTiles,
  getLoadableTransports,
  getMergeableAllies,
  getMountableTandemSisters,
  getUnloadableTiles,
  reconstructPath,
  type ReachableMap,
} from '@/engine/pathfinding';
import type { MapId } from '@/data/maps';
import type { Coord, GameState, HeroId, RealmId, Tile, Unit, UnitTypeId } from '@/engine/types';
import { getBiomeForMap, type BiomePalette } from '@/renderer/biomes';
import type { Camera } from '@/renderer/camera';
import { TILE_SIZE } from '@/renderer/constants';
import { getAccessibilitySettings } from '@/utils/accessibility';
import {
  getScreenShakeOffset,
  updateAndRenderBiomeAtmosphere,
  updateAndRenderParticles,
  updateAndRenderWeatherOverlay,
} from '@/renderer/particles';
import {
  applyCelBandLightingPass,
  applyDirectionalShadingPass,
  applyPixelSnapQuantize,
  applySpecularSweepPass,
  applyTerrainBouncePass,
  drawBaseAtmosphereFx,
  drawFactionPennant,
  drawHeroicBacklight,
  drawHeroRegaliaAccents,
  drawHeroRegaliaBehind,
  drawPolishedContactShadow,
  drawRefinedHeroRing,
  getSpritePolishConfig,
} from '@/renderer/spritePolish';
import type { CombatClash, FloatingFx } from '@/store/gameStore';

export { TILE_SIZE } from '@/renderer/constants';

interface SpriteScratch {
  rawCanvas: HTMLCanvasElement;
  rawCtx: CanvasRenderingContext2D;
  tintCanvas: HTMLCanvasElement;
  tintCtx: CanvasRenderingContext2D;
  scale: number;
}

let cachedSpriteScratch: SpriteScratch | null = null;

function getSpriteScratch(desiredScale = 2): SpriteScratch | null {
  if (typeof document === 'undefined') return null;
  if (cachedSpriteScratch && cachedSpriteScratch.scale === desiredScale) {
    return cachedSpriteScratch;
  }
  const scale = desiredScale;
  const padSize = (TILE_SIZE + 4) * scale;
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = padSize;
  rawCanvas.height = padSize;
  const rawCtx = rawCanvas.getContext('2d');
  const tintCanvas = document.createElement('canvas');
  tintCanvas.width = padSize;
  tintCanvas.height = padSize;
  const tintCtx = tintCanvas.getContext('2d');
  if (!rawCtx || !tintCtx) return null;
  rawCtx.imageSmoothingEnabled = true;
  tintCtx.imageSmoothingEnabled = true;
  cachedSpriteScratch = { rawCanvas, rawCtx, tintCanvas, tintCtx, scale };
  return cachedSpriteScratch;
}

/** Smooth rounded-rect helper for HD-2D sculpted armor, helmets, and shields. */
function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
  ctx.fill();
}

/** Smooth Bézier billowing cape with shadow fold and optional trim. */
function drawFlowingCape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dx: number,
  dy: number,
  wave: number,
  mainColor: string,
  shadeColor: string,
  trimColor?: string
): void {
  ctx.fillStyle = shadeColor;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + dx * 0.65, y + dy * 0.35 + wave, x + dx + wave * 0.8, y + dy);
  ctx.quadraticCurveTo(x + dx * 0.45, y + dy * 0.92, x + 3, y + dy * 0.72);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.moveTo(x + 1, y);
  ctx.quadraticCurveTo(x + dx * 0.55, y + dy * 0.25 + wave * 0.8, x + dx * 0.88 + wave * 0.6, y + dy - 1.5);
  ctx.quadraticCurveTo(x + dx * 0.35, y + dy * 0.78, x + 2, y + dy * 0.55);
  ctx.closePath();
  ctx.fill();

  if (trimColor) {
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x + dx + wave * 0.8, y + dy);
    ctx.quadraticCurveTo(x + dx * 0.45, y + dy * 0.92, x + 3, y + dy * 0.72);
    ctx.stroke();
  }
}

/** Sculpted HD-2D warhorse mount with arched neck, flowing mane/tail, tapered legs, and barding. */
function drawSculptedHorse(
  ctx: CanvasRenderingContext2D,
  px: number,
  cy: number,
  opts: {
    coat: string;
    coatShade: string;
    mane: string;
    hoof: string;
    barding: string;
    bardingTrim: string;
    chamfron: string;
    stride: number;
    wave: number;
    prancing?: boolean;
  }
): void {
  const { coat, coatShade, mane, hoof, barding, bardingTrim, chamfron, stride, wave, prancing } = opts;

  // Flowing S-curve tail
  ctx.fillStyle = mane;
  ctx.beginPath();
  ctx.moveTo(px + 11, cy + 24);
  ctx.quadraticCurveTo(px + 4, cy + 25 + wave * 0.7, px + 5 + wave * 0.6, cy + 33);
  ctx.quadraticCurveTo(px + 9, cy + 31 + wave * 0.4, px + 12, cy + 27);
  ctx.closePath();
  ctx.fill();

  // Far-side legs (darker shade)
  const legLift = prancing ? -2 : 0;
  ctx.fillStyle = coatShade;
  ctx.beginPath();
  ctx.moveTo(px + 14, cy + 30);
  ctx.lineTo(px + 12 - stride, cy + 39);
  ctx.lineTo(px + 15 - stride, cy + 39);
  ctx.lineTo(px + 17, cy + 30);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px + 28, cy + 29);
  ctx.lineTo(px + 30 + stride, cy + 38 + legLift);
  ctx.lineTo(px + 33 + stride, cy + 38 + legLift);
  ctx.lineTo(px + 31, cy + 29);
  ctx.closePath();
  ctx.fill();

  // Muscular rounded torso
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(px + 22, cy + 26.5, 12.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly shadow
  ctx.fillStyle = coatShade;
  ctx.beginPath();
  ctx.ellipse(px + 22, cy + 29, 10.5, 2.5, 0, 0, Math.PI);
  ctx.fill();

  // Near-side legs + hooves
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(px + 11, cy + 29);
  ctx.lineTo(px + 9.5 + stride, cy + 39);
  ctx.lineTo(px + 12.5 + stride, cy + 39);
  ctx.lineTo(px + 14.5, cy + 29);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px + 30, cy + 28);
  ctx.lineTo(px + 33 - stride, cy + 38 + legLift);
  ctx.lineTo(px + 36 - stride, cy + 37.5 + legLift);
  ctx.lineTo(px + 33, cy + 28);
  ctx.closePath();
  ctx.fill();

  // Hooves
  ctx.fillStyle = hoof;
  fillRoundRect(ctx, px + 9 + stride, cy + 38, 3.8, 2.4, 0.8);
  fillRoundRect(ctx, px + 12 - stride, cy + 38, 3.5, 2.2, 0.8);
  fillRoundRect(ctx, px + 30 + stride, cy + 37 + legLift, 3.5, 2.2, 0.8);
  fillRoundRect(ctx, px + 32.5 - stride, cy + 36.8 + legLift, 3.8, 2.4, 0.8);

  // Draped royal barding cloth with golden trim
  ctx.fillStyle = barding;
  ctx.beginPath();
  ctx.moveTo(px + 11, cy + 23.5);
  ctx.quadraticCurveTo(px + 22, cy + 22, px + 33, cy + 24);
  ctx.lineTo(px + 32, cy + 31.5);
  ctx.quadraticCurveTo(px + 22, cy + 33, px + 12, cy + 31);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = bardingTrim;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(px + 12, cy + 30.8);
  ctx.quadraticCurveTo(px + 22, cy + 32.8, px + 32, cy + 31.3);
  ctx.stroke();

  // Arched neck & sculpted equine head
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(px + 29, cy + 26);
  ctx.quadraticCurveTo(px + 31, cy + 16, px + 35, cy + 13);
  ctx.lineTo(px + 42.5, cy + 16.5);
  ctx.quadraticCurveTo(px + 43, cy + 19.5, px + 40, cy + 20);
  ctx.lineTo(px + 35.5, cy + 19.5);
  ctx.quadraticCurveTo(px + 35, cy + 24, px + 33.5, cy + 27);
  ctx.closePath();
  ctx.fill();

  // Flowing arched mane along crest of neck
  ctx.fillStyle = mane;
  ctx.beginPath();
  ctx.moveTo(px + 34.5, cy + 12.8);
  ctx.quadraticCurveTo(px + 29.5, cy + 15.5, px + 28.5, cy + 22.5);
  ctx.lineTo(px + 31.5, cy + 21.5);
  ctx.quadraticCurveTo(px + 32, cy + 16.5, px + 35.5, cy + 14);
  ctx.closePath();
  ctx.fill();

  // Pointed horse ear, chamfron armor, & eye
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(px + 34.5, cy + 13.5);
  ctx.lineTo(px + 36, cy + 10.2);
  ctx.lineTo(px + 37.5, cy + 13.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = chamfron;
  ctx.beginPath();
  ctx.moveTo(px + 36, cy + 13.2);
  ctx.lineTo(px + 42, cy + 16.2);
  ctx.lineTo(px + 40.5, cy + 17.8);
  ctx.lineTo(px + 35.5, cy + 15.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(px + 37.8, cy + 16.2, 1, 0, Math.PI * 2);
  ctx.fill();
}

const REALM_COLORS: Record<RealmId, { primary: string; dark: string; light: string; banner: string }> = {
  solaria: {
    primary: '#2563eb',
    dark: '#1e3a8a',
    light: '#60a5fa',
    banner: '#facc15',
  },
  ironhold: {
    primary: '#dc2626',
    dark: '#7f1d1d',
    light: '#f87171',
    banner: '#cbd5e1',
  },
};

export interface MoveAnim {
  unitId: string;
  path: Coord[];
  startedAt: number;
  stepMs: number;
}

export interface RenderContextState {
  game: GameState;
  mapId?: MapId;
  camera: Camera;
  viewWidth: number;
  viewHeight: number;
  selectedUnitId: string | null;
  inspectedEnemyId?: string | null;
  tutorialTargetCoord?: Coord | null;
  sageHighlight?: {
    fromTile?: Coord;
    toTile?: Coord;
    targetTile?: Coord;
    kind?: string;
  } | null;
  reachable: ReachableMap | null;
  pendingMoveTo: Coord | null;
  unloadCargoId: string | null;
  dismountingTandem?: boolean;
  clueTile?: Coord | null;
  hoveredTile: Coord | null;
  showAuras: boolean;
  showDangerZone?: boolean;
  moveAnim?: MoveAnim | null;
  fxList: FloatingFx[];
  activeClash: CombatClash | null;
  timeMs: number;
  dtSec?: number;
}

export function renderBattleCanvas(
  ctx: CanvasRenderingContext2D,
  rc: RenderContextState
): void {
  const {
    game,
    mapId,
    camera,
    viewWidth,
    viewHeight,
    selectedUnitId,
    inspectedEnemyId = null,
    tutorialTargetCoord = null,
    sageHighlight = null,
    reachable,
    pendingMoveTo,
    unloadCargoId,
    dismountingTandem = false,
    clueTile = null,
    hoveredTile,
    showAuras,
    showDangerZone = false,
    moveAnim = null,
    fxList,
    activeClash,
    timeMs,
    dtSec = 0.016,
  } = rc;
  const widthPx = game.width * TILE_SIZE;
  const heightPx = game.height * TILE_SIZE;

  const biome = getBiomeForMap(mapId);

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = biome.canvasBg;
  ctx.fillRect(0, 0, viewWidth, viewHeight);

  // Brief micro screen-shake on combat impact, Crits, KOs, Gate breaches & Hero Powers
  const extraShake = getScreenShakeOffset(dtSec);
  let shakeX = extraShake.x;
  let shakeY = extraShake.y;
  if (activeClash) {
    const age = timeMs - activeClash.createdAt;
    const hit1 = age >= 120 && age <= 280;
    const hit2 = activeClash.hasCounter && age >= 600 && age <= 760;
    if (hit1 || hit2) {
      shakeX += Math.round(Math.sin(timeMs * 0.9) * 3);
      shakeY += Math.round(Math.cos(timeMs * 1.1) * 2.5);
    }
  }

  ctx.save();
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x + shakeX, -camera.y + shakeY);

  // Subtle border frame around the battlefield
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(-1.5, -1.5, widthPx + 3, heightPx + 3);

  // Compute visible tile bounds for fast rendering on large maps
  const minX = Math.max(0, Math.floor(camera.x / TILE_SIZE) - 1);
  const maxX = Math.min(game.width - 1, Math.ceil((camera.x + viewWidth / camera.zoom) / TILE_SIZE) + 1);
  const minY = Math.max(0, Math.floor(camera.y / TILE_SIZE) - 1);
  const maxY = Math.min(game.height - 1, Math.ceil((camera.y + viewHeight / camera.zoom) / TILE_SIZE) + 1);

  // 1. Draw Visible Terrain Tiles
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      drawTile(ctx, game, game.tiles[y][x], timeMs, biome);
    }
  }

  // 2. Subtle Pixel Grid Lines (softened so lush terrain breathes while keeping tactical clarity)
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.11)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= game.width; x++) {
    ctx.beginPath();
    ctx.moveTo(x * TILE_SIZE + 0.5, 0);
    ctx.lineTo(x * TILE_SIZE + 0.5, heightPx);
    ctx.stroke();
  }
  for (let y = 0; y <= game.height; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * TILE_SIZE + 0.5);
    ctx.lineTo(widthPx, y * TILE_SIZE + 0.5);
    ctx.stroke();
  }

  // 3. Draw Hero Command Aura Overlays (normal aura + shimmering Sisterhood Bond + Crown of Four Mega-Aura)
  if (showAuras) {
    const pulse = 0.14 + Math.sin(timeMs / 380) * 0.05;
    for (const realm of game.turnOrder) {
      const { auraTiles, bondTiles, megaTiles } = getCommandAuraCoverage(game, realm);
      if (auraTiles.length === 0) continue;
      const auraSet = new Set(auraTiles.map((c) => `${c.x},${c.y}`));
      ctx.fillStyle =
        realm === 'solaria'
          ? `rgba(250, 204, 21, ${pulse})`
          : `rgba(248, 113, 113, ${pulse * 0.85})`;
      ctx.strokeStyle =
        realm === 'solaria'
          ? `rgba(253, 224, 71, ${0.55 + Math.sin(timeMs / 300) * 0.2})`
          : `rgba(248, 113, 113, ${0.55 + Math.sin(timeMs / 300) * 0.2})`;
      ctx.lineWidth = 2;

      for (const c of auraTiles) {
        const tx = c.x * TILE_SIZE;
        const ty = c.y * TILE_SIZE;
        ctx.fillRect(tx + 2, ty + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.beginPath();
        if (!auraSet.has(`${c.x},${c.y - 1}`)) {
          ctx.moveTo(tx + 1, ty + 1);
          ctx.lineTo(tx + TILE_SIZE - 1, ty + 1);
        }
        if (!auraSet.has(`${c.x},${c.y + 1}`)) {
          ctx.moveTo(tx + 1, ty + TILE_SIZE - 1);
          ctx.lineTo(tx + TILE_SIZE - 1, ty + TILE_SIZE - 1);
        }
        if (!auraSet.has(`${c.x - 1},${c.y}`)) {
          ctx.moveTo(tx + 1, ty + 1);
          ctx.lineTo(tx + 1, ty + TILE_SIZE - 1);
        }
        if (!auraSet.has(`${c.x + 1},${c.y}`)) {
          ctx.moveTo(tx + TILE_SIZE - 1, ty + 1);
          ctx.lineTo(tx + TILE_SIZE - 1, ty + TILE_SIZE - 1);
        }
        ctx.stroke();
      }

      // Shimmering Cyan-Gold Sisterhood Pair Bond Zone (2 overlapping sisters)
      if (bondTiles.length > 0) {
        const shimmer = 0.24 + Math.sin(timeMs / 240) * 0.1;
        for (const c of bondTiles) {
          const tx = c.x * TILE_SIZE;
          const ty = c.y * TILE_SIZE;
          ctx.fillStyle = `rgba(56, 189, 248, ${shimmer})`;
          ctx.fillRect(tx + 3, ty + 3, TILE_SIZE - 6, TILE_SIZE - 6);
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.strokeRect(tx + 3, ty + 3, TILE_SIZE - 6, TILE_SIZE - 6);
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('✦', tx + 5, ty + 13);
        }
      }

      // Prismatic "Crown of Four" Mega-Aura (3-4 overlapping sisters)
      if (megaTiles.length > 0) {
        const hue = (timeMs / 18) % 360;
        for (const c of megaTiles) {
          const tx = c.x * TILE_SIZE;
          const ty = c.y * TILE_SIZE;
          ctx.fillStyle = `hsla(${hue}, 92%, 62%, 0.34)`;
          ctx.fillRect(tx + 2, ty + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(tx + 2.5, ty + 2.5, TILE_SIZE - 5, TILE_SIZE - 5);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('♛', tx + 5, ty + 13);
        }
      }
    }
  }

  const a11y = getAccessibilitySettings();
  const overlayLineBonus = a11y.highContrast ? 1.5 : 0;

  // 3b. Enemy Danger Zone Overlay (all tiles threatened by the opposing realm)
  if (showDangerZone) {
    const enemyRealm: RealmId = game.activeRealm === 'solaria' ? 'ironhold' : 'solaria';
    const dangerSet = computeDangerZone(game, enemyRealm);
    const pulse = a11y.reducedMotion ? 0.24 : 0.22 + Math.sin(timeMs / 280) * 0.06;
    ctx.fillStyle = a11y.colorblindSafe
      ? `rgba(245, 158, 11, ${pulse + 0.04})`
      : `rgba(239, 68, 68, ${pulse})`;
    for (const key of dangerSet) {
      const [xs, ys] = key.split(',');
      const tx = Number(xs);
      const ty = Number(ys);
      const px = tx * TILE_SIZE;
      const py = ty * TILE_SIZE;
      ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
      if (a11y.colorblindSafe) {
        ctx.save();
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.55)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(px + 4, py + TILE_SIZE - 4);
        ctx.lineTo(px + TILE_SIZE - 4, py + 4);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.strokeStyle = a11y.colorblindSafe
      ? 'rgba(251, 191, 36, 0.95)'
      : a11y.highContrast
        ? '#fca5a5'
        : 'rgba(248, 113, 113, 0.78)';
    ctx.lineWidth = 2 + overlayLineBonus;
    for (const key of dangerSet) {
      const [xs, ys] = key.split(',');
      const tx = Number(xs);
      const ty = Number(ys);
      const px = tx * TILE_SIZE;
      const py = ty * TILE_SIZE;
      if (!dangerSet.has(`${tx},${ty - 1}`)) {
        ctx.beginPath(); ctx.moveTo(px, py + 1); ctx.lineTo(px + TILE_SIZE, py + 1); ctx.stroke();
      }
      if (!dangerSet.has(`${tx},${ty + 1}`)) {
        ctx.beginPath(); ctx.moveTo(px, py + TILE_SIZE - 1); ctx.lineTo(px + TILE_SIZE, py + TILE_SIZE - 1); ctx.stroke();
      }
      if (!dangerSet.has(`${tx - 1},${ty}`)) {
        ctx.beginPath(); ctx.moveTo(px + 1, py); ctx.lineTo(px + 1, py + TILE_SIZE); ctx.stroke();
      }
      if (!dangerSet.has(`${tx + 1},${ty}`)) {
        ctx.beginPath(); ctx.moveTo(px + TILE_SIZE - 1, py); ctx.lineTo(px + TILE_SIZE - 1, py + TILE_SIZE); ctx.stroke();
      }
    }
  }

  // 3c. Inspected Enemy Unit Movement Range (Amber) + Attack Radius (Crimson)
  if (inspectedEnemyId) {
    const enemy = game.units.find((u) => u.id === inspectedEnemyId);
    if (enemy) {
      const { moveTiles, attackTiles } = computeUnitThreatZones(game, enemy);

      // Movement range tiles (warm amber)
      for (const key of moveTiles) {
        const [xs, ys] = key.split(',');
        const tx = Number(xs);
        const ty = Number(ys);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
        ctx.fillRect(tx * TILE_SIZE + 2, ty * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tx * TILE_SIZE + 2.5, ty * TILE_SIZE + 2.5, TILE_SIZE - 5, TILE_SIZE - 5);
      }

      // Outer attack reach / firing ring (distinct crimson)
      const atkPulse = 0.34 + Math.sin(timeMs / 240) * 0.08;
      for (const key of attackTiles) {
        const [xs, ys] = key.split(',');
        const tx = Number(xs);
        const ty = Number(ys);
        ctx.fillStyle = `rgba(239, 68, 68, ${atkPulse})`;
        ctx.fillRect(tx * TILE_SIZE + 2, ty * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.92)';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx * TILE_SIZE + 3, ty * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);
      }

      // Highlight the inspected enemy's own tile
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.strokeRect(
        enemy.x * TILE_SIZE + 2,
        enemy.y * TILE_SIZE + 2,
        TILE_SIZE - 4,
        TILE_SIZE - 4
      );
    }
  }

  // 4. Movement & Attack Highlights
  const selectedUnit = selectedUnitId
    ? game.units.find((u) => u.id === selectedUnitId) ?? null
    : null;

  if (selectedUnit && reachable && !pendingMoveTo) {
    for (const d of reachable.destinations) {
      const dx = d.x * TILE_SIZE;
      const dy = d.y * TILE_SIZE;
      ctx.fillStyle = a11y.highContrast
        ? 'rgba(56, 189, 248, 0.44)'
        : 'rgba(56, 189, 248, 0.34)';
      ctx.fillRect(dx + 2, dy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = a11y.highContrast ? '#f0f9ff' : 'rgba(186, 230, 253, 0.75)';
      ctx.lineWidth = 2 + overlayLineBonus;
      ctx.strokeRect(dx + 3, dy + 3, TILE_SIZE - 6, TILE_SIZE - 6);
      if (a11y.colorblindSafe) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
        ctx.fillRect(dx + 5, dy + 5, 4, 4);
      }
    }

    // Highlight allied transports this unit can board
    const loadable = getLoadableTransports(game, selectedUnit, reachable);
    for (const tr of loadable) {
      ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
      ctx.fillRect(tr.x * TILE_SIZE + 2, tr.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(tr.x * TILE_SIZE + 3, tr.y * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);
    }

    // Highlight wounded same-type allies this unit can merge into
    const mergeable = getMergeableAllies(game, selectedUnit, reachable);
    for (const ally of mergeable) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.38)';
      ctx.fillRect(ally.x * TILE_SIZE + 2, ally.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(ally.x * TILE_SIZE + 3, ally.y * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);
    }

    // Highlight allied Sisters that Mona can mount onto (Arcane Ride-Along)
    const tandemCarriers = getMountableTandemSisters(game, selectedUnit, reachable);
    for (const sis of tandemCarriers) {
      const pulse = 0.36 + Math.sin(timeMs / 180) * 0.14;
      ctx.fillStyle = `rgba(192, 132, 252, ${pulse})`;
      ctx.fillRect(sis.x * TILE_SIZE + 2, sis.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(sis.x * TILE_SIZE + 3, sis.y * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);
    }

    // Highlight direct targets already in range
    const directEnemies = getAttackableEnemyUnits(game, selectedUnit, selectedUnit);
    for (const e of directEnemies) {
      drawTargetReticle(ctx, e.x, e.y, timeMs);
      const galeBehind = getGaleSwoopTarget(game, selectedUnit, selectedUnit, e);
      if (galeBehind) {
        drawGaleSwoopIndicator(ctx, selectedUnit, e, galeBehind, timeMs);
      }
    }
    const directGates = getAttackableEnemyGates(game, selectedUnit, selectedUnit);
    for (const g of directGates) {
      drawTargetReticle(ctx, g.x, g.y, timeMs);
    }
    // Highlight adjacent healable allies in emerald green for Sun Cleric
    const directHeals = getHealableAllies(game, selectedUnit, selectedUnit);
    for (const ally of directHeals) {
      const pulse = 0.28 + Math.sin(timeMs / 210) * 0.12;
      ctx.fillStyle = `rgba(74, 222, 128, ${pulse})`;
      ctx.fillRect(ally.x * TILE_SIZE + 2, ally.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(ally.x * TILE_SIZE + 3, ally.y * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);
    }

    // Path preview arrow when hovering a reachable tile
    if (hoveredTile) {
      const path = reconstructPath(reachable, hoveredTile);
      if (path && path.length > 1) {
        drawPathArrow(ctx, path);
      }
    }
  }

  // 5. Pending Move Staged Position & Attack Targets
  if (selectedUnit && pendingMoveTo) {
    ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.fillRect(
      pendingMoveTo.x * TILE_SIZE + 2,
      pendingMoveTo.y * TILE_SIZE + 2,
      TILE_SIZE - 4,
      TILE_SIZE - 4
    );
    const enemies = getAttackableEnemyUnits(game, selectedUnit, pendingMoveTo);
    for (const e of enemies) {
      drawTargetReticle(ctx, e.x, e.y, timeMs);
      const galeBehind = getGaleSwoopTarget(game, selectedUnit, pendingMoveTo, e);
      if (galeBehind) {
        drawGaleSwoopIndicator(ctx, pendingMoveTo, e, galeBehind, timeMs);
      }
    }
    const gates = getAttackableEnemyGates(game, selectedUnit, pendingMoveTo);
    for (const g of gates) {
      drawTargetReticle(ctx, g.x, g.y, timeMs);
    }
    const stagedHeals = getHealableAllies(game, selectedUnit, pendingMoveTo);
    for (const ally of stagedHeals) {
      const pulse = 0.32 + Math.sin(timeMs / 200) * 0.14;
      ctx.fillStyle = `rgba(74, 222, 128, ${pulse})`;
      ctx.fillRect(ally.x * TILE_SIZE + 2, ally.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(ally.x * TILE_SIZE + 3, ally.y * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);
    }
    if (dismountingTandem && selectedUnit.tandemPartnerHeroId) {
      const dismountTiles = getDismountableTiles(game, selectedUnit, pendingMoveTo);
      for (const dt of dismountTiles) {
        ctx.fillStyle = 'rgba(192, 132, 252, 0.42)';
        ctx.fillRect(dt.x * TILE_SIZE + 2, dt.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 3;
        ctx.strokeRect(dt.x * TILE_SIZE + 3, dt.y * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);
      }
    }
    if (unloadCargoId) {
      const cargo = selectedUnit.cargo?.find((c) => c.id === unloadCargoId);
      if (cargo) {
        const dropTiles = getUnloadableTiles(game, selectedUnit, pendingMoveTo, cargo);
        for (const dt of dropTiles) {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.42)';
          ctx.fillRect(dt.x * TILE_SIZE + 2, dt.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 3;
          ctx.strokeRect(dt.x * TILE_SIZE + 3, dt.y * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        }
      }
    }
  }

  // 5b. Fair Fog of War Veil (when enabled in War Room modifiers)
  const fogViewerRealm =
    !game.players.solaria.isCpu && game.players.ironhold.isCpu
      ? 'solaria'
      : game.activeRealm;
  const visibleTiles = game.modifiers?.fogOfWar
    ? computeVisibleTiles(game, fogViewerRealm)
    : null;
  if (visibleTiles) {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 15, 32, 0.54)';
    for (let y = 0; y < game.height; y++) {
      for (let x = 0; x < game.width; x++) {
        if (!visibleTiles.has(`${x},${y}`)) {
          ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
      }
    }
    ctx.restore();
  }

  // 6. Draw Units (with smooth tile-by-tile walk + combat lunge + staged preview)
  const computeWalkOffset = (unitId: string, anchorX: number, anchorY: number) => {
    if (!moveAnim || moveAnim.unitId !== unitId || moveAnim.path.length < 2) {
      return { dx: 0, dy: 0 };
    }
    const totalSteps = moveAnim.path.length - 1;
    const elapsed = Math.max(0, timeMs - moveAnim.startedAt);
    const progress = Math.min(totalSteps, elapsed / moveAnim.stepMs);
    const segIdx = Math.min(totalSteps - 1, Math.floor(progress));
    const frac = progress - segIdx;
    const a = moveAnim.path[segIdx];
    const b = moveAnim.path[segIdx + 1];
    const interpX = a.x + (b.x - a.x) * frac;
    const interpY = a.y + (b.y - a.y) * frac;
    return {
      dx: (interpX - anchorX) * TILE_SIZE,
      dy: (interpY - anchorY) * TILE_SIZE,
    };
  };

  for (const unit of game.units) {
    if (visibleTiles && !isUnitVisibleToRealm(game, unit, fogViewerRealm, visibleTiles)) {
      continue;
    }
    const isMovingGhost = selectedUnit?.id === unit.id && pendingMoveTo !== null;
    const lunge = computeUnitLungeOffset(unit, activeClash, timeMs);
    const walk = isMovingGhost ? { dx: 0, dy: 0 } : computeWalkOffset(unit.id, unit.x, unit.y);

    drawUnit(
      ctx,
      game,
      unit,
      timeMs,
      isMovingGhost ? 0.3 : 1,
      lunge.dx + walk.dx,
      lunge.dy + walk.dy
    );
  }
  if (selectedUnit && pendingMoveTo) {
    const stagedWalk = computeWalkOffset(selectedUnit.id, pendingMoveTo.x, pendingMoveTo.y);
    drawUnit(
      ctx,
      game,
      { ...selectedUnit, x: pendingMoveTo.x, y: pendingMoveTo.y },
      timeMs,
      0.95,
      stagedWalk.dx,
      stagedWalk.dy
    );
  }

  // 6b. On-Map Matchup Advantage Pips (▲ strong / ▼ weak) when a friendly unit is selected
  if (selectedUnit) {
    for (const enemy of game.units) {
      if (enemy.owner === selectedUnit.owner) continue;
      if (visibleTiles && !isUnitVisibleToRealm(game, enemy, fogViewerRealm, visibleTiles)) {
        continue;
      }
      const baseDmg = BASE_DAMAGE[selectedUnit.type][enemy.type];
      if (baseDmg <= 0) continue;
      const isStrong = baseDmg >= 65;
      const isWeak = baseDmg <= 30;
      if (!isStrong && !isWeak) continue;

      const ex = enemy.x * TILE_SIZE + TILE_SIZE - 13;
      const ey = enemy.y * TILE_SIZE + 4;
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(ex, ey, 11, 11);
      ctx.fillStyle = isStrong ? '#4ade80' : '#fbbf24';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isStrong ? '▲' : '▼', ex + 5.5, ey + 6);
      ctx.restore();
    }
  }

  // 6c. Visible Capture Progress Badges (⚑ remaining) on partially captured properties
  for (let y = 0; y < game.height; y++) {
    for (let x = 0; x < game.width; x++) {
      const tile = game.tiles[y][x];
      if (tile.capturePoints !== undefined && tile.capturePoints < 20) {
        const bx = x * TILE_SIZE + 2;
        const by = y * TILE_SIZE + 2;
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.fillRect(bx, by, 26, 12);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, 25, 11);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`⚑${tile.capturePoints}`, bx + 13, by + 6.5);
        ctx.restore();
      }
    }
  }

  // 6c2. Shimmering Golden Clue Marker for Secret Mission trigger tiles (fair & visible!)
  if (clueTile) {
    const ct = game.tiles[clueTile.y]?.[clueTile.x];
    if (ct && ct.owner !== 'solaria') {
      const cx = clueTile.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = clueTile.y * TILE_SIZE + 10;
      const glow = 0.65 + Math.sin(timeMs / 240) * 0.35;
      ctx.save();
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', cx, cy + 0.5);
      ctx.restore();
    }
  }

  // 6d. Combat Projectiles, Impact Slash Bursts & 60fps Pixel Particles
  if (activeClash) {
    drawCombatClashFx(ctx, activeClash, timeMs);
  }
  updateAndRenderParticles(ctx, dtSec);

  // 7. Hover Cursor + Phase 9.1 Waygate Pair Link & Cursed Bog Hazard Preview
  if (hoveredTile) {
    const px = hoveredTile.x * TILE_SIZE;
    const py = hoveredTile.y * TILE_SIZE;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);

    const hTile = game.tiles[hoveredTile.y]?.[hoveredTile.x];
    if (hTile?.terrain === 'waygate' && hTile.waygatePairId) {
      for (let wy = 0; wy < game.height; wy++) {
        for (let wx = 0; wx < game.width; wx++) {
          if (wx === hTile.x && wy === hTile.y) continue;
          const partner = game.tiles[wy][wx];
          if (partner.terrain === 'waygate' && partner.waygatePairId === hTile.waygatePairId) {
            ctx.save();
            ctx.strokeStyle = hTile.waygatePairId === 'beta' ? '#e879f9' : '#22d3ee';
            ctx.lineWidth = 3;
            ctx.setLineDash([7, 5]);
            ctx.lineDashOffset = -(timeMs / 40);
            ctx.beginPath();
            ctx.moveTo(px + TILE_SIZE / 2, py + TILE_SIZE / 2);
            ctx.lineTo(wx * TILE_SIZE + TILE_SIZE / 2, wy * TILE_SIZE + TILE_SIZE / 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    }

    if (
      hTile?.terrain === 'cursed_bog' &&
      selectedUnit &&
      reachable?.costByKey.has(`${hTile.x},${hTile.y}`) &&
      !pendingMoveTo
    ) {
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(px + TILE_SIZE - 10, py + 10, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#e9d5ff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('☠', px + TILE_SIZE - 10, py + 10.5);
      ctx.restore();
    }
  }

  // 7b. Guided Tutorial Pulsing Golden Target Ring + Bouncing Arrow
  if (tutorialTargetCoord) {
    const px = tutorialTargetCoord.x * TILE_SIZE;
    const py = tutorialTargetCoord.y * TILE_SIZE;
    const pulse = 0.55 + Math.sin(timeMs / 180) * 0.4;
    const bounce = Math.round(Math.sin(timeMs / 170) * 4);
    ctx.save();
    ctx.fillStyle = `rgba(250, 204, 21, ${0.18 + pulse * 0.16})`;
    ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);

    // Bouncing golden chevron above the target tile
    const cx = px + TILE_SIZE / 2;
    const arrowY = py - 8 + bounce;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(cx - 10, arrowY - 12);
    ctx.lineTo(cx + 10, arrowY - 12);
    ctx.lineTo(cx, arrowY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(cx - 8, arrowY - 10);
    ctx.lineTo(cx + 8, arrowY - 10);
    ctx.lineTo(cx, arrowY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 7c. Sage Mode Guided Spotlight + Animated March Arrow + Target Beacon (7.8.5)
  if (sageHighlight) {
    const pulse = 0.5 + Math.sin(timeMs / 180) * 0.4;
    const bounce = Math.round(Math.sin(timeMs / 170) * 4);
    ctx.save();

    if (sageHighlight.fromTile) {
      const fx = sageHighlight.fromTile.x * TILE_SIZE;
      const fy = sageHighlight.fromTile.y * TILE_SIZE;
      ctx.fillStyle = `rgba(250, 204, 21, ${0.18 + pulse * 0.14})`;
      ctx.fillRect(fx + 2, fy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(fx + 2, fy + 2, TILE_SIZE - 4, TILE_SIZE - 4);

      // Bouncing golden chevron over the unit/building to tap first
      const cx = fx + TILE_SIZE / 2;
      const arrowY = fy - 7 + bounce;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(cx - 9, arrowY - 11);
      ctx.lineTo(cx + 9, arrowY - 11);
      ctx.lineTo(cx, arrowY + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(cx - 7, arrowY - 9);
      ctx.lineTo(cx + 7, arrowY - 9);
      ctx.lineTo(cx, arrowY);
      ctx.closePath();
      ctx.fill();
    }

    if (sageHighlight.toTile) {
      const tx = sageHighlight.toTile.x * TILE_SIZE;
      const ty = sageHighlight.toTile.y * TILE_SIZE;
      const sameAsFrom =
        sageHighlight.fromTile &&
        sageHighlight.fromTile.x === sageHighlight.toTile.x &&
        sageHighlight.fromTile.y === sageHighlight.toTile.y;

      if (!sameAsFrom) {
        ctx.fillStyle = `rgba(56, 189, 248, ${0.2 + pulse * 0.14})`;
        ctx.fillRect(tx + 3, ty + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.strokeRect(tx + 3, ty + 3, TILE_SIZE - 6, TILE_SIZE - 6);

        if (sageHighlight.fromTile) {
          const x1 = sageHighlight.fromTile.x * TILE_SIZE + TILE_SIZE / 2;
          const y1 = sageHighlight.fromTile.y * TILE_SIZE + TILE_SIZE / 2;
          const x2 = tx + TILE_SIZE / 2;
          const y2 = ty + TILE_SIZE / 2;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 4;
          ctx.setLineDash([8, 6]);
          ctx.lineDashOffset = -(timeMs / 35);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Destination dot
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(x2, y2, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }

    if (sageHighlight.targetTile) {
      const gx = sageHighlight.targetTile.x * TILE_SIZE;
      const gy = sageHighlight.targetTile.y * TILE_SIZE;
      const sameAsTo =
        sageHighlight.toTile &&
        sageHighlight.toTile.x === sageHighlight.targetTile.x &&
        sageHighlight.toTile.y === sageHighlight.targetTile.y;
      if (!sameAsTo) {
        const isHeal = sageHighlight.kind === 'heal';
        ctx.fillStyle = isHeal
          ? `rgba(74, 222, 128, ${0.22 + pulse * 0.14})`
          : `rgba(239, 68, 68, ${0.22 + pulse * 0.14})`;
        ctx.fillRect(gx + 2, gy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = isHeal ? '#4ade80' : '#f87171';
        ctx.lineWidth = 3.5;
        ctx.strokeRect(gx + 2, gy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      }
    }

    ctx.restore();
  }

  // 8. Floating Combat / Capture FX
  for (const fx of fxList) {
    const age = timeMs - fx.createdAt;
    if (age < 0 || age > 1300) continue;
    const progress = age / 1300;
    const cx = fx.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = fx.y * TILE_SIZE + 12 - progress * 26;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress * 0.9);
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(fx.text, cx + 1, cy + 1);
    ctx.fillStyle = fx.color;
    ctx.fillText(fx.text, cx, cy);
    ctx.restore();
  }

  ctx.restore();

  // 8b. Ambient Biome Atmosphere (snow, embers, sun-motes, sea spray, obsidian ash)
  updateAndRenderBiomeAtmosphere(ctx, biome.id, viewWidth, viewHeight, dtSec);
  updateAndRenderWeatherOverlay(ctx, game.modifiers?.weather, viewWidth, viewHeight, dtSec);

  // 8b2. Subtle Biome Directional Sunlight & Diorama Vignette
  ctx.save();
  const sunGrad = ctx.createLinearGradient(0, 0, viewWidth * 0.75, viewHeight * 0.75);
  if (biome.id === 'cinder') {
    sunGrad.addColorStop(0, 'rgba(251, 146, 60, 0.08)');
    sunGrad.addColorStop(1, 'rgba(15, 23, 42, 0.12)');
  } else if (biome.id === 'obsidian') {
    sunGrad.addColorStop(0, 'rgba(168, 85, 247, 0.07)');
    sunGrad.addColorStop(1, 'rgba(2, 6, 23, 0.16)');
  } else if (biome.id === 'alpine') {
    sunGrad.addColorStop(0, 'rgba(224, 242, 254, 0.09)');
    sunGrad.addColorStop(1, 'rgba(15, 23, 42, 0.08)');
  } else {
    sunGrad.addColorStop(0, 'rgba(254, 249, 195, 0.09)');
    sunGrad.addColorStop(1, 'rgba(15, 23, 42, 0.07)');
  }
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  ctx.restore();

  // 8c. Turn-Long Supercharged Power Edge Glow when active realm's Hero Power is active
  if (game.players[game.activeRealm].heroPowerActive) {
    const pulse = 0.22 + Math.sin(timeMs / 240) * 0.1;
    const isSol = game.activeRealm === 'solaria';
    const edgeColor = isSol
      ? `rgba(250, 204, 21, ${pulse.toFixed(2)})`
      : `rgba(239, 68, 68, ${pulse.toFixed(2)})`;
    ctx.save();
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, viewWidth - 10, viewHeight - 10);
    ctx.restore();
  }

  // 9. Off-screen map edge pan indicators (only shown on edges with more map to scroll/pan)
  const visibleW = viewWidth / camera.zoom;
  const visibleH = viewHeight / camera.zoom;
  const moreTop = camera.y > 6;
  const moreBottom = camera.y + visibleH < heightPx - 6;
  const moreLeft = camera.x > 6;
  const moreRight = camera.x + visibleW < widthPx - 6;

  if (moreTop || moreBottom || moreLeft || moreRight) {
    const pulse = 0.55 + Math.sin(timeMs / 340) * 0.25;
    ctx.save();
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const drawChevron = (x: number, y: number, glyph: string) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(1, pulse + 0.2)})`;
      ctx.fillText(glyph, x, y + 0.5);
    };

    if (moreTop) {
      const g = ctx.createLinearGradient(0, 0, 0, 22);
      g.addColorStop(0, 'rgba(2, 6, 23, 0.55)');
      g.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, viewWidth, 22);
      drawChevron(viewWidth / 2, 14, '▲');
    }
    if (moreBottom) {
      const g = ctx.createLinearGradient(0, viewHeight - 22, 0, viewHeight);
      g.addColorStop(0, 'rgba(2, 6, 23, 0)');
      g.addColorStop(1, 'rgba(2, 6, 23, 0.62)');
      ctx.fillStyle = g;
      ctx.fillRect(0, viewHeight - 22, viewWidth, 22);
      drawChevron(viewWidth / 2, viewHeight - 14, '▼');
    }
    if (moreLeft) {
      const g = ctx.createLinearGradient(0, 0, 22, 0);
      g.addColorStop(0, 'rgba(2, 6, 23, 0.55)');
      g.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 22, viewHeight);
      drawChevron(14, viewHeight / 2, '◀');
    }
    if (moreRight) {
      const g = ctx.createLinearGradient(viewWidth - 22, 0, viewWidth, 0);
      g.addColorStop(0, 'rgba(2, 6, 23, 0)');
      g.addColorStop(1, 'rgba(2, 6, 23, 0.55)');
      ctx.fillStyle = g;
      ctx.fillRect(viewWidth - 22, 0, 22, viewHeight);
      drawChevron(viewWidth - 14, viewHeight / 2, '▶');
    }
    ctx.restore();
  }
}



function drawTile(
  ctx: CanvasRenderingContext2D,
  game: GameState,
  tile: Tile,
  timeMs: number,
  biome: BiomePalette
): void {
  const px = tile.x * TILE_SIZE;
  const py = tile.y * TILE_SIZE;
  const S = TILE_SIZE;
  const hash = (tile.x * 37 + tile.y * 73 + tile.x * tile.y * 11) & 255;

  // Base ground with subtle checkerboard-free lushness variation
  ctx.fillStyle = biome.plainsBase;
  ctx.fillRect(px, py, S, S);
  if (hash % 3 === 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.fillRect(px, py, S, S);
  } else if (hash % 3 === 1) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.04)';
    ctx.fillRect(px, py, S, S);
  }

  switch (tile.terrain) {
    case 'plains': {
      // Soft painterly grass patches + sculpted 3-blade grass tufts
      ctx.fillStyle = biome.plainsMid;
      ctx.fillRect(px + ((hash * 3) % 28) + 4, py + ((hash * 5) % 28) + 4, 10, 6);
      ctx.fillRect(px + ((hash * 7) % 24) + 14, py + ((hash * 11) % 26) + 12, 8, 5);

      const drawGrassTuft = (gx: number, gy: number) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
        ctx.fillRect(gx - 1, gy + 3, 7, 2);
        ctx.fillStyle = biome.plainsLight;
        ctx.fillRect(gx, gy + 1, 2, 3);
        ctx.fillRect(gx + 2, gy - 1, 2, 5);
        ctx.fillRect(gx + 4, gy + 1, 2, 3);
      };
      drawGrassTuft(px + 6 + (hash % 5), py + 9 + ((hash >> 2) % 4));
      drawGrassTuft(px + 28 + ((hash >> 1) % 6), py + 24 + (hash % 5));
      drawGrassTuft(px + 13 + ((hash >> 3) % 7), py + 36 + ((hash >> 4) % 3));

      // Subtle scattered wildflowers / frost crystals / cinder sparks on deterministic tiles
      if ((tile.x * 7 + tile.y * 13) % 4 === 0) {
        const fx = px + 10 + (hash % 12);
        const fy = py + 18 + ((hash >> 2) % 10);
        ctx.fillStyle = biome.treeLeafDark;
        ctx.fillRect(fx, fy + 2, 2, 2);
        ctx.fillStyle = biome.flowerA;
        ctx.fillRect(fx - 1, fy, 3, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(fx, fy, 1, 1);

        const fx2 = px + 32 + (hash % 7);
        const fy2 = py + 32 + ((hash >> 3) % 7);
        ctx.fillStyle = biome.flowerB;
        ctx.fillRect(fx2, fy2, 2, 2);
        ctx.fillStyle = biome.flowerA;
        ctx.fillRect(fx2 + 1, fy2 - 1, 1, 1);
      }
      break;
    }

    case 'woods': {
      // Rich mossy forest floor with dappled canopy shade
      ctx.fillStyle = biome.woodsBg;
      ctx.fillRect(px, py, S, S);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.fillRect(px + 3, py + 4, S - 6, S - 8);
      ctx.fillStyle = biome.plainsMid;
      ctx.fillRect(px + 5, py + 6, 8, 4);
      ctx.fillRect(px + 33, py + 36, 9, 4);
      // 3-tier shaded pixel pine trees (back-to-front painter's order)
      drawTree(ctx, px + 13, py + 21, biome, 0.92);
      drawTree(ctx, px + 34, py + 19, biome, 0.95);
      drawTree(ctx, px + 23, py + 33, biome, 1.08);
      break;
    }

    case 'mountain': {
      // Grounded rocky base skirt + subtle meadow border
      ctx.fillStyle = biome.mountainBg;
      ctx.fillRect(px + 2, py + 4, S - 4, S - 6);
      // Soft ground shadow beneath mountain range
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath();
      ctx.ellipse(px + S / 2 + 2, py + S - 5, 21, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Secondary background ridge (left-rear)
      ctx.fillStyle = biome.mountainBg;
      ctx.beginPath();
      ctx.moveTo(px + 2, py + S - 6);
      ctx.lineTo(px + 13, py + 14);
      ctx.lineTo(px + 25, py + S - 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.beginPath();
      ctx.moveTo(px + 2, py + S - 6);
      ctx.lineTo(px + 13, py + 14);
      ctx.lineTo(px + 14, py + S - 6);
      ctx.closePath();
      ctx.fill();

      // Main sculpted peak — sunlit left slope + deeply shaded right slope
      ctx.fillStyle = biome.mountainRock;
      ctx.beginPath();
      ctx.moveTo(px + 6, py + S - 4);
      ctx.lineTo(px + S / 2 + 2, py + 5);
      ctx.lineTo(px + S - 3, py + S - 4);
      ctx.closePath();
      ctx.fill();

      // Sunlit left ridge face
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(px + 6, py + S - 4);
      ctx.lineTo(px + S / 2 + 2, py + 5);
      ctx.lineTo(px + S / 2, py + S - 4);
      ctx.closePath();
      ctx.fill();

      // Shadowed right ridge face
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath();
      ctx.moveTo(px + S / 2 + 2, py + 5);
      ctx.lineTo(px + S - 3, py + S - 4);
      ctx.lineTo(px + S / 2, py + S - 4);
      ctx.closePath();
      ctx.fill();

      // Crag striations
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.fillRect(px + 17, py + 28, 3, 7);
      ctx.fillRect(px + 29, py + 24, 3, 9);

      // Jagged sunlit peak cap (snow / ember / obsidian glow)
      ctx.fillStyle = biome.mountainCap;
      ctx.beginPath();
      ctx.moveTo(px + S / 2 - 6, py + 18);
      ctx.lineTo(px + S / 2 + 2, py + 5);
      ctx.lineTo(px + S / 2 + 10, py + 18);
      ctx.lineTo(px + S / 2 + 5, py + 15);
      ctx.lineTo(px + S / 2 + 2, py + 20);
      ctx.lineTo(px + S / 2 - 2, py + 15);
      ctx.closePath();
      ctx.fill();

      // Crisp silhouette outline on upper ridge
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 6, py + S - 4);
      ctx.lineTo(px + S / 2 + 2, py + 5);
      ctx.lineTo(px + S - 3, py + S - 4);
      ctx.stroke();
      break;
    }

    case 'road': {
      // Auto-tiled medieval cobblestone road with warm earthen shoulder & stone joints
      const isRoadConn = (nx: number, ny: number) => {
        const t = game.tiles[ny]?.[nx]?.terrain;
        return (
          t === 'road' ||
          t === 'bridge' ||
          t === 'gate' ||
          t === 'citadel' ||
          t === 'village' ||
          t === 'barracks'
        );
      };
      const connN = isRoadConn(tile.x, tile.y - 1);
      const connS = isRoadConn(tile.x, tile.y + 1);
      const connW = isRoadConn(tile.x - 1, tile.y);
      const connE = isRoadConn(tile.x + 1, tile.y);

      const drawRoadOuter = (rx: number, ry: number, rw: number, rh: number) => {
        // Dark earthen verge
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.fillRect(rx - 3, ry - 3, rw + 6, rh + 6);
        // Stone curbing
        ctx.fillStyle = biome.roadEdge;
        ctx.fillRect(rx - 2, ry - 2, rw + 4, rh + 4);
      };
      drawRoadOuter(px + 12, py + 12, 24, 24);
      if (connN) drawRoadOuter(px + 12, py, 24, 16);
      if (connS) drawRoadOuter(px + 12, py + 32, 24, 16);
      if (connW) drawRoadOuter(px, py + 12, 16, 24);
      if (connE) drawRoadOuter(px + 32, py + 12, 16, 24);

      // Clean inner road surface
      ctx.fillStyle = biome.roadBase;
      ctx.fillRect(px + 12, py + 12, 24, 24);
      if (connN) ctx.fillRect(px + 12, py, 24, 16);
      if (connS) ctx.fillRect(px + 12, py + 32, 24, 16);
      if (connW) ctx.fillRect(px, py + 12, 16, 24);
      if (connE) ctx.fillRect(px + 32, py + 12, 16, 24);

      // Sunlit center crown & individual cobblestone paving blocks
      const drawCobble = (cx: number, cy: number, cw: number, ch: number) => {
        ctx.fillStyle = biome.roadEdge;
        ctx.fillRect(cx, cy + ch - 1, cw, 1);
        ctx.fillRect(cx + cw - 1, cy, 1, ch);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.fillRect(cx, cy, cw - 1, 1);
      };
      drawCobble(px + 15, py + 15, 7, 5);
      drawCobble(px + 25, py + 17, 7, 5);
      drawCobble(px + 17, py + 24, 8, 5);
      drawCobble(px + 27, py + 27, 6, 5);
      if (connN) drawCobble(px + 20, py + 4, 8, 5);
      if (connS) drawCobble(px + 18, py + 38, 8, 5);
      if (connW) drawCobble(px + 4, py + 20, 6, 5);
      if (connE) drawCobble(px + 38, py + 21, 6, 5);
      break;
    }

    case 'river': {
      ctx.fillStyle = biome.waterBase;
      ctx.fillRect(px, py, S, S);
      // Subtle deeper current band down the center
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.fillRect(px + 6, py + 6, S - 12, S - 12);

      // Organic grassy + earthen-cliff riverbanks on land-facing edges
      const isWater = (nx: number, ny: number) => {
        const t = game.tiles[ny]?.[nx]?.terrain;
        return t === 'river' || t === 'bridge' || t === 'sea' || t === 'shoal' || t === 'harbor' || t === 'reef';
      };
      if (tile.y > 0 && !isWater(tile.x, tile.y - 1)) {
        ctx.fillStyle = biome.plainsBase;
        ctx.fillRect(px, py, S, 4);
        ctx.fillStyle = '#78350f'; // earthen riverbank cliff face
        ctx.fillRect(px, py + 4, S, 3);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.25)'; // water shadow under top bank
        ctx.fillRect(px, py + 7, S, 2);
      }
      if (tile.y < game.height - 1 && !isWater(tile.x, tile.y + 1)) {
        ctx.fillStyle = biome.plainsBase;
        ctx.fillRect(px, py + S - 5, S, 5);
        ctx.fillStyle = biome.plainsLight;
        ctx.fillRect(px, py + S - 5, S, 2);
      }
      if (tile.x > 0 && !isWater(tile.x - 1, tile.y)) {
        ctx.fillStyle = biome.plainsBase;
        ctx.fillRect(px, py, 5, S);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 4, py, 2, S);
      }
      if (tile.x < game.width - 1 && !isWater(tile.x + 1, tile.y)) {
        ctx.fillStyle = biome.plainsBase;
        ctx.fillRect(px + S - 5, py, 5, S);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + S - 6, py, 2, S);
      }

      // Animated water ripples & sunlit caustic glints
      const wave = Math.sin(timeMs / 420 + tile.x * 0.8 + tile.y * 0.6) * 3;
      ctx.fillStyle = biome.waterWave;
      ctx.fillRect(px + Math.round(9 + wave), py + 15, 13, 2);
      ctx.fillRect(px + Math.round(21 - wave), py + 28, 15, 2);
      ctx.fillRect(px + Math.round(12 + wave * 0.8), py + 37, 10, 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillRect(px + Math.round(13 + wave), py + 14, 5, 1);
      ctx.fillRect(px + Math.round(26 - wave), py + 27, 4, 1);
      break;
    }

    case 'sea': {
      ctx.fillStyle = biome.waterBase;
      ctx.fillRect(px, py, S, S);
      // Subtle ocean depth undulation
      if ((tile.x + tile.y) % 2 === 0) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
        ctx.fillRect(px, py, S, S);
      }
      const wave = Math.sin(timeMs / 520 + tile.x * 0.9 + tile.y * 0.7) * 3;
      const glint = 0.32 + (Math.sin(timeMs / 360 + tile.x * 1.4 + tile.y) + 1) * 0.24;
      ctx.fillStyle = biome.waterWave;
      ctx.fillRect(px + Math.round(7 + wave), py + 14, 15, 2);
      ctx.fillRect(px + Math.round(22 - wave), py + 32, 16, 2);
      ctx.fillStyle = `rgba(224, 242, 254, ${glint.toFixed(2)})`;
      ctx.fillRect(px + Math.round(11 + wave), py + 13, 6, 1);
      ctx.fillRect(px + Math.round(27 - wave), py + 31, 5, 1);

      // Layered coastal shallows + animated white surf foam along land-facing edges
      const isSeaLike = (nx: number, ny: number) => {
        const t = game.tiles[ny]?.[nx]?.terrain;
        return !t || t === 'sea' || t === 'reef' || t === 'harbor' || t === 'river' || t === 'bridge';
      };
      const foamAlpha = 0.45 + (Math.sin(timeMs / 380 + tile.x + tile.y) + 1) * 0.18;
      const drawCoast = (rx: number, ry: number, rw: number, rh: number, fx: number, fy: number, fw: number, fh: number) => {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
        ctx.fillRect(rx, ry, rw, rh);
        ctx.fillStyle = `rgba(240, 249, 255, ${foamAlpha.toFixed(2)})`;
        ctx.fillRect(fx, fy, fw, fh);
      };
      if (!isSeaLike(tile.x, tile.y - 1)) drawCoast(px, py, S, 7, px, py, S, 3);
      if (!isSeaLike(tile.x, tile.y + 1)) drawCoast(px, py + S - 7, S, 7, px, py + S - 3, S, 3);
      if (!isSeaLike(tile.x - 1, tile.y)) drawCoast(px, py, 7, S, px, py, 3, S);
      if (!isSeaLike(tile.x + 1, tile.y)) drawCoast(px + S - 7, py, 7, S, px + S - 3, py, 3, S);
      break;
    }

    case 'shoal': {
      // Warm golden beach with wet sand rim & gentle lapping turquoise tide
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px, py, S, S);
      ctx.fillStyle = '#fcd34d';
      ctx.fillRect(px + 5, py + 9, 13, 4);
      ctx.fillRect(px + 25, py + 24, 15, 4);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(px + 10, py + 17, 9, 2);
      ctx.fillRect(px + 30, py + 12, 8, 2);
      // Wet sand & lapping tide
      const tide = Math.round(Math.sin(timeMs / 460 + tile.x) * 1.5);
      ctx.fillStyle = '#d97706';
      ctx.globalAlpha = 0.22;
      ctx.fillRect(px, py + S - 10 + tide, S, 4);
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.fillRect(px, py + S - 7 + tide, S, 7 - tide);
      ctx.fillStyle = 'rgba(240, 249, 255, 0.7)';
      ctx.fillRect(px, py + S - 7 + tide, S, 2);
      break;
    }

    case 'reef': {
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(px, py, S, S);
      // Submerged dark reef halo
      ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
      ctx.beginPath();
      ctx.ellipse(px + 24, py + 26, 19, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      // Jagged sea crags with sunlit tips & dark bases
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 7, py + 14, 13, 11);
      ctx.fillRect(px + 23, py + 23, 15, 11);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + 8, py + 12, 10, 7);
      ctx.fillRect(px + 25, py + 21, 11, 7);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 9, py + 11, 6, 3);
      ctx.fillRect(px + 26, py + 20, 7, 3);
      // Animated surf foam rings
      const foamShift = Math.floor(timeMs / 420 + tile.x) % 2;
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(px + 5 - foamShift, py + 25, 16 + foamShift * 2, 2);
      ctx.fillRect(px + 22 - foamShift, py + 34, 18 + foamShift * 2, 2);
      break;
    }

    case 'bridge': {
      ctx.fillStyle = biome.waterBase;
      ctx.fillRect(px, py, S, S);

      // Auto-orient bridge: vertical (N-S) if river flanks left/right, otherwise horizontal (E-W)
      const leftIsRiver = tile.x > 0 && game.tiles[tile.y][tile.x - 1].terrain === 'river';
      const rightIsRiver = tile.x < game.width - 1 && game.tiles[tile.y][tile.x + 1].terrain === 'river';
      const topIsRiver = tile.y > 0 && game.tiles[tile.y - 1][tile.x].terrain === 'river';
      const bottomIsRiver = tile.y < game.height - 1 && game.tiles[tile.y + 1][tile.x].terrain === 'river';
      const isVertical = (leftIsRiver || rightIsRiver) && !(topIsRiver || bottomIsRiver);

      // Match riverbanks on land-facing sides
      ctx.fillStyle = biome.plainsBase;
      if (isVertical) {
        if (tile.y > 0 && !topIsRiver) ctx.fillRect(px, py, S, 5);
        if (tile.y < game.height - 1 && !bottomIsRiver) ctx.fillRect(px, py + S - 5, S, 5);
      } else {
        if (tile.x > 0 && !leftIsRiver) ctx.fillRect(px, py, 5, S);
        if (tile.x < game.width - 1 && !rightIsRiver) ctx.fillRect(px + S - 5, py, 5, S);
      }

      if (isVertical) {
        // Water shadow beneath bridge
        ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
        ctx.fillRect(px + 13, py, S - 20, S);
        // Timber deck & planks with highlights
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 9, py, S - 18, S);
        for (let i = 2; i < S; i += 8) {
          ctx.fillStyle = '#b45309';
          ctx.fillRect(px + 12, py + i, S - 24, 6);
          ctx.fillStyle = '#d97706';
          ctx.fillRect(px + 13, py + i, S - 26, 2);
        }
        // Guardrails & posts
        ctx.fillStyle = '#451a03';
        ctx.fillRect(px + 9, py, 3, S);
        ctx.fillRect(px + S - 12, py, 3, S);
        ctx.fillStyle = '#f59e0b';
        for (let i = 4; i < S; i += 16) {
          ctx.fillRect(px + 9, py + i, 3, 3);
          ctx.fillRect(px + S - 12, py + i, 3, 3);
        }
      } else {
        // Water shadow beneath bridge
        ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
        ctx.fillRect(px, py + 13, S, S - 20);
        // Timber deck & planks with highlights
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px, py + 9, S, S - 18);
        for (let i = 2; i < S; i += 8) {
          ctx.fillStyle = '#b45309';
          ctx.fillRect(px + i, py + 12, 6, S - 24);
          ctx.fillStyle = '#d97706';
          ctx.fillRect(px + i, py + 13, 2, S - 26);
        }
        // Guardrails & posts
        ctx.fillStyle = '#451a03';
        ctx.fillRect(px, py + 9, S, 3);
        ctx.fillRect(px, py + S - 12, S, 3);
        ctx.fillStyle = '#f59e0b';
        for (let i = 4; i < S; i += 16) {
          ctx.fillRect(px + i, py + 9, 3, 3);
          ctx.fillRect(px + i, py + S - 12, 3, 3);
        }
      }
      break;
    }

    case 'wall': {
      // Auto-tiled beveled ashlar stone fortress wall with drop shadow
      const isWall = (nx: number, ny: number) => {
        const t = game.tiles[ny]?.[nx]?.terrain;
        return t === 'wall' || t === 'gate';
      };
      const wN = isWall(tile.x, tile.y - 1);
      const wS = isWall(tile.x, tile.y + 1);
      const wW = isWall(tile.x - 1, tile.y);
      const wE = isWall(tile.x + 1, tile.y);

      const x0 = wW ? 0 : 4;
      const y0 = wN ? 0 : 4;
      const ww = S - x0 - (wE ? 0 : 4);
      const wh = S - y0 - (wS ? 0 : 4);

      // Ground drop shadow
      if (!wS) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
        ctx.fillRect(px + x0 + 2, py + y0 + wh, ww, 4);
      }

      // Outer dark masonry border + midtone stone body
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px + x0, py + y0, ww, wh);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + x0 + 2, py + y0 + 2, ww - 4, wh - 4);
      // Sunlit upper-left bevel
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + x0 + 2, py + y0 + 2, ww - 4, 3);

      // Stone crenellations along top edge when exposed
      if (!wN) {
        for (const cx of [4, 19, 34]) {
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(px + cx - 1, py + 2, 12, 9);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(px + cx, py + 3, 10, 7);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(px + cx, py + 7, 10, 3);
        }
      }
      // Ashlar brick mortar lines
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + x0 + 4, py + 22, ww - 8, 2);
      ctx.fillRect(px + x0 + 4, py + 33, ww - 8, 2);
      ctx.fillRect(px + 22, py + 14, 2, 8);
      ctx.fillRect(px + 14, py + 24, 2, 9);
      ctx.fillRect(px + 32, py + 24, 2, 9);
      break;
    }

    case 'gate': {
      // Auto-connect gatehouse to adjacent walls & show road passing cleanly underneath
      const isWall = (nx: number, ny: number) => {
        const t = game.tiles[ny]?.[nx]?.terrain;
        return t === 'wall' || t === 'gate';
      };
      const wN = isWall(tile.x, tile.y - 1);
      const wS = isWall(tile.x, tile.y + 1);
      const wW = isWall(tile.x - 1, tile.y);
      const wE = isWall(tile.x + 1, tile.y);
      const isHorizontalWall = (wW || wE) && !(wN || wS);

      // Underlying 24px cobblestone road running through the gatehouse
      if (isHorizontalWall) {
        ctx.fillStyle = biome.roadEdge;
        ctx.fillRect(px + 10, py, 28, S);
        ctx.fillStyle = biome.roadBase;
        ctx.fillRect(px + 12, py, 24, S);
      } else {
        ctx.fillStyle = biome.roadEdge;
        ctx.fillRect(px, py + 10, S, 28);
        ctx.fillStyle = biome.roadBase;
        ctx.fillRect(px, py + 12, S, 24);
      }

      // Stone gatehouse frame seamlessly matching adjacent auto-tiled walls
      const gx0 = wW ? 0 : 4;
      const gy0 = wN ? 0 : 4;
      const gw = S - gx0 - (wE ? 0 : 4);
      const gh = S - gy0 - (wS ? 0 : 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px + gx0, py + gy0, gw, gh);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + gx0 + 2, py + gy0 + 2, gw - 4, gh - 4);

      // Twin stone buttresses & top lintel crenellations
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + gx0 + 2, py + gy0 + 1, 8, 6);
      ctx.fillRect(px + gx0 + gw - 10, py + gy0 + 1, 8, 6);

      // Arched timber & iron-bound portcullis door
      ctx.fillStyle = '#2e1005';
      ctx.fillRect(px + 11, py + 11, S - 22, S - 19);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 13, py + 13, S - 26, S - 22);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(px + 14, py + 13, S - 28, 4);
      ctx.fillStyle = '#1e293b';
      for (let gx = 15; gx <= S - 16; gx += 6) {
        ctx.fillRect(px + gx, py + 13, 2, S - 22);
      }
      ctx.fillRect(px + 12, py + 21, S - 24, 3);
      ctx.fillRect(px + 12, py + 29, S - 24, 2);

      // Owner crest banner above the arch
      if (tile.owner) {
        ctx.fillStyle = REALM_COLORS[tile.owner].primary;
        ctx.fillRect(px + 14, py + 5, S - 28, 5);
        ctx.fillStyle = REALM_COLORS[tile.owner].banner;
        ctx.fillRect(px + 22, py + 6, 4, 3);
      }

      const hpRatio = Math.max(0, (tile.gateHp ?? MAX_GATE_HP) / MAX_GATE_HP);
      if (hpRatio < 0.65) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px + 14, py + 14);
        ctx.lineTo(px + 23, py + 23);
        ctx.lineTo(px + 19, py + 32);
        ctx.moveTo(px + 33, py + 16);
        ctx.lineTo(px + 26, py + 26);
        ctx.stroke();
      }
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 8, py + S - 7, S - 16, 5);
      ctx.fillStyle = hpRatio > 0.5 ? '#facc15' : '#ef4444';
      ctx.fillRect(px + 9, py + S - 6, Math.round((S - 18) * hpRatio), 3);
      break;
    }

    case 'citadel':
    case 'village':
    case 'barracks':
    case 'aerie':
    case 'harbor':
    case 'war_shrine':
    case 'aegis_shrine':
    case 'sun_shrine': {
      drawProperty(ctx, tile, timeMs);
      break;
    }
    case 'waygate': {
      // Paired Arcane Waygate portal arch (alpha = cyan-gold, beta = violet-gold)
      const isBeta = tile.waygatePairId === 'beta';
      const glow = 0.65 + Math.sin(timeMs / 260 + tile.x + tile.y) * 0.25;
      // Stone plinth
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 8, py + 34, 32, 8);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + 10, py + 35, 28, 4);
      // Stone portal arch
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(px + 24, py + 28, 13, Math.PI, 0);
      ctx.stroke();
      // Swirling arcane vortex core
      ctx.fillStyle = isBeta
        ? `rgba(168, 85, 247, ${glow})`
        : `rgba(34, 211, 238, ${glow})`;
      ctx.beginPath();
      ctx.ellipse(px + 24, py + 26, 9, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isBeta ? '#f5d0fe' : '#e0f2fe';
      ctx.beginPath();
      ctx.ellipse(px + 24, py + 26, 4, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Gold keystone rune
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 22, py + 12, 4, 4);
      break;
    }
    case 'cursed_bog': {
      // Toxic purple-emerald mire with bubbling pools & reeds
      ctx.fillStyle = '#3b2f4a';
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#2d4a3e';
      ctx.fillRect(px + 3, py + 4, 42, 40);
      // Bubbling mire pools
      const bubble = Math.sin(timeMs / 340 + tile.x * 1.7 + tile.y) * 1.5;
      ctx.fillStyle = '#581c87';
      ctx.beginPath();
      ctx.ellipse(px + 16, py + 20, 9, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(px + 33, py + 32, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(px + 15, py + 19 + bubble * 0.4, 2.2, 0, Math.PI * 2);
      ctx.arc(px + 34, py + 31 - bubble * 0.4, 1.8, 0, Math.PI * 2);
      ctx.fill();
      // Twisted dark reeds
      ctx.fillStyle = '#14532d';
      ctx.fillRect(px + 7, py + 28, 2, 11);
      ctx.fillRect(px + 10, py + 31, 2, 8);
      ctx.fillRect(px + 38, py + 11, 2, 10);
      break;
    }
  }

  // Optional one-time Gold Supply Cache treasure chest
  if (tile.supplyGold && tile.supplyGold > 0) {
    const glint = 0.55 + Math.sin(timeMs / 210 + tile.x) * 0.45;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.beginPath();
    ctx.ellipse(px + 24, py + 39, 12, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wooden iron-bound chest with golden clasp
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 13, py + 23, 22, 16);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px + 14, py + 24, 20, 14);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(px + 14, py + 24, 20, 5);
    // Gold bands & lock
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 14, py + 29, 20, 2);
    ctx.fillRect(px + 22, py + 27, 4, 6);
    ctx.fillStyle = `rgba(254, 240, 138, ${glint.toFixed(2)})`;
    ctx.fillRect(px + 22, py + 17, 4, 4);
    ctx.fillRect(px + 23, py + 15, 2, 8);
    ctx.fillRect(px + 20, py + 18, 8, 2);
  }
}

function drawTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  biome: BiomePalette,
  scale = 1
): void {
  const s = scale;
  // Ground contact shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.beginPath();
  ctx.ellipse(cx + 1, cy + 8 * s, 9 * s, 3.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bark trunk with highlight
  ctx.fillStyle = '#451a03';
  ctx.fillRect(Math.round(cx - 2.5 * s), Math.round(cy + 3 * s), Math.round(5 * s), Math.round(7 * s));
  ctx.fillStyle = '#78350f';
  ctx.fillRect(Math.round(cx - 1.5 * s), Math.round(cy + 3 * s), Math.round(2 * s), Math.round(6 * s));

  // 3-tier layered pine canopy (bottom, mid, crown) with dark silhouette + sunlit upper-left highlight
  const tiers: [number, number, number][] = [
    [cy + 5 * s, 10 * s, 8 * s],
    [cy - 1 * s, 8.5 * s, 8 * s],
    [cy - 7 * s, 6.5 * s, 7.5 * s],
  ];
  for (const [baseY, halfW, h] of tiers) {
    // Dark outline / shadow silhouette
    ctx.fillStyle = '#0f291e';
    ctx.beginPath();
    ctx.moveTo(cx - halfW - 1, baseY + 1);
    ctx.lineTo(cx, baseY - h - 1);
    ctx.lineTo(cx + halfW + 1, baseY + 1);
    ctx.closePath();
    ctx.fill();

    // Base dark foliage
    ctx.fillStyle = biome.treeLeafDark;
    ctx.beginPath();
    ctx.moveTo(cx - halfW, baseY);
    ctx.lineTo(cx, baseY - h);
    ctx.lineTo(cx + halfW, baseY);
    ctx.closePath();
    ctx.fill();

    // Sunlit upper-left boughs
    ctx.fillStyle = biome.treeLeafLight;
    ctx.beginPath();
    ctx.moveTo(cx - halfW + 1.5, baseY - 1);
    ctx.lineTo(cx, baseY - h + 0.5);
    ctx.lineTo(cx + 1, baseY - 2);
    ctx.closePath();
    ctx.fill();
  }
}

function drawProperty(ctx: CanvasRenderingContext2D, tile: Tile, timeMs: number): void {
  const px = tile.x * TILE_SIZE;
  const py = tile.y * TILE_SIZE;
  const S = TILE_SIZE;
  const color = tile.owner ? REALM_COLORS[tile.owner].primary : '#94a3b8';
  const dark = tile.owner ? REALM_COLORS[tile.owner].dark : '#475569';
  const light = tile.owner ? REALM_COLORS[tile.owner].light : '#cbd5e1';
  const flagWave = Math.floor(timeMs / 280) % 2;

  // Ground contact shadow beneath land structures
  if (tile.terrain !== 'harbor') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    ctx.beginPath();
    ctx.ellipse(px + S / 2 + 1, py + S - 5, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (tile.terrain === 'citadel') {
    // Grand Multi-Towered Royal Keep
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 5, py + 15, S - 10, S - 19);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 6, py + 16, S - 12, S - 21);
    // Shaded right wall & sunlit left wall
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + S / 2, py + 16, S / 2 - 6, S - 21);

    // Central high keep tower
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 14, py + 7, 20, S - 11);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 15, py + 8, 18, S - 13);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 25, py + 8, 8, S - 13);

    // Roofs / Realm Turret Spires with sunlit ridge
    ctx.fillStyle = dark;
    ctx.fillRect(px + 5, py + 11, 11, 7);
    ctx.fillRect(px + S - 16, py + 11, 11, 7);
    ctx.fillRect(px + 14, py + 3, 20, 7);
    ctx.fillStyle = color;
    ctx.fillRect(px + 6, py + 11, 9, 5);
    ctx.fillRect(px + S - 15, py + 11, 9, 5);
    ctx.fillRect(px + 15, py + 3, 18, 5);
    ctx.fillStyle = light;
    ctx.fillRect(px + 16, py + 4, 10, 2);

    // Warm lit castle windows
    ctx.fillStyle = '#fde047';
    ctx.fillRect(px + 18, py + 15, 3, 4);
    ctx.fillRect(px + 27, py + 15, 3, 4);
    ctx.fillRect(px + 9, py + 23, 3, 4);
    ctx.fillRect(px + S - 12, py + 23, 3, 4);

    // Arched portcullis doorway
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 19, py + 29, 10, 14);
    ctx.fillStyle = dark;
    ctx.fillRect(px + 20, py + 30, 8, 13);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 22, py + 30, 1, 13);
    ctx.fillRect(px + 25, py + 30, 1, 13);

    // Waving Royal Standard
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + 23, py + 0, 2, 6);
    ctx.fillStyle = tile.owner ? REALM_COLORS[tile.owner].banner : '#e2e8f0';
    ctx.fillRect(px + 25, py + 0 + flagWave, 9, 4);
  } else if (tile.terrain === 'barracks') {
    // Fortified Stone Garrison Armory
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 7, py + 15, S - 14, S - 20);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 8, py + 16, S - 16, S - 22);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 8, py + 16, 12, S - 22);
    // Beveled realm roof
    ctx.fillStyle = dark;
    ctx.fillRect(px + 5, py + 10, S - 10, 8);
    ctx.fillStyle = color;
    ctx.fillRect(px + 6, py + 10, S - 12, 6);
    ctx.fillStyle = light;
    ctx.fillRect(px + 7, py + 11, S - 18, 2);
    // Dark arched iron gate + flanking torches
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 17, py + 25, 14, 17);
    ctx.fillStyle = dark;
    ctx.fillRect(px + 18, py + 26, 12, 16);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(px + 12, py + 25, 2, 3);
    ctx.fillRect(px + S - 14, py + 25, 2, 3);
    // Golden sword/anvil crest
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 22, py + 12, 4, 4);
  } else if (tile.terrain === 'aerie') {
    // Sculpted Sky Spire / Mage Tower
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 13, py + 13, 22, S - 17);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 14, py + 14, 20, S - 19);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 14, py + 14, 9, S - 19);
    // Stepped stone base
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px + 9, py + 32, 30, 11);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 10, py + 33, 28, 8);
    // Pointed spire roof with shadow half
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(px + 10, py + 16);
    ctx.lineTo(px + S / 2, py + 2);
    ctx.lineTo(px + S - 10, py + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(px + 11, py + 15);
    ctx.lineTo(px + S / 2, py + 3);
    ctx.lineTo(px + S / 2 + 2, py + 15);
    ctx.closePath();
    ctx.fill();
    // Pulsing sky crystal window
    const glow = 0.45 + Math.sin(timeMs / 280 + tile.x) * 0.25;
    ctx.fillStyle = `rgba(56, 189, 248, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px + 24, py + 23, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 21, py + 19, 6, 8);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(px + 22, py + 20, 2, 5);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 22, py + 1, 4, 4);
  } else if (tile.terrain === 'harbor') {
    // Deep Coastal Shipyard over shimmering water
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(px, py, S, S);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.fillRect(px + 5 + flagWave * 3, py + 7, 14, 2);
    // Wooden pier + shadowed pilings
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(px + 4, py + 38, S - 8, 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px + 4, py + 28, S - 8, 12);
    ctx.fillStyle = '#b45309';
    for (let x = 6; x < S - 8; x += 6) {
      ctx.fillRect(px + x, py + 29, 4, 9);
    }
    ctx.fillStyle = '#451a03';
    ctx.fillRect(px + 8, py + 38, 4, 6);
    ctx.fillRect(px + S - 12, py + 38, 4, 6);
    // Boathouse with warm lit window & realm roof
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 9, py + 14, 24, 15);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 10, py + 15, 22, 13);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(px + 14, py + 19, 4, 4);
    ctx.fillStyle = dark;
    ctx.fillRect(px + 7, py + 9, 28, 7);
    ctx.fillStyle = color;
    ctx.fillRect(px + 8, py + 10, 26, 5);
    // Timber crane arm
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px + 34, py + 11, 3, 19);
    ctx.fillRect(px + 28, py + 11, 11, 3);
  } else if (
    tile.terrain === 'war_shrine' ||
    tile.terrain === 'aegis_shrine' ||
    tile.terrain === 'sun_shrine'
  ) {
    // Ancient Carved Stone Shrine Pedestal + Radiant Domain Sigil
    const pulse = 0.65 + Math.sin(timeMs / 240 + tile.x) * 0.35;
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 7, py + 33, S - 14, 9);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 10, py + 29, S - 20, 5);
    // Twin fluted stone pillars
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 11, py + 13, 7, 17);
    ctx.fillRect(px + S - 18, py + 13, 7, 17);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 12, py + 14, 5, 16);
    ctx.fillRect(px + S - 17, py + 14, 5, 16);
    // Lintel cap tinted by owner
    ctx.fillStyle = dark;
    ctx.fillRect(px + 9, py + 10, S - 18, 5);
    ctx.fillStyle = color;
    ctx.fillRect(px + 10, py + 11, S - 20, 3);

    if (tile.terrain === 'war_shrine') {
      ctx.fillStyle = `rgba(251, 113, 133, ${(pulse * 0.5).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px + 24, py + 23, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(px + 22, py + 15, 4, 14);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(px + 19, py + 24, 10, 3);
    } else if (tile.terrain === 'aegis_shrine') {
      ctx.fillStyle = `rgba(56, 189, 248, ${(pulse * 0.5).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px + 24, py + 23, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + 19, py + 17, 10, 10);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(px + 21, py + 19, 6, 6);
    } else {
      ctx.fillStyle = `rgba(250, 204, 21, ${(pulse * 0.55).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px + 24, py + 22, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(px + 24, py + 22, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 23, py + 21, 2, 2);
    }
  } else {
    // Half-Timbered Medieval Village Cottage with warm glowing window & chimney
    // Stone chimney + gentle smoke puff
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px + 30, py + 10, 5, 10);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.55)';
    ctx.fillRect(px + 31 + flagWave, py + 6 - flagWave, 3, 3);

    // Plaster walls with timber beams
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 11, py + 21, S - 22, S - 26);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(px + 12, py + 22, S - 24, S - 28);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(px + 26, py + 22, 10, S - 28);
    // Timber crossbeam
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px + 12, py + 28, S - 24, 2);

    // Pitched roof with sunlit left & shadowed right slopes
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(px + 6, py + 24);
    ctx.lineTo(px + S / 2, py + 7);
    ctx.lineTo(px + S - 6, py + 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(px + 8, py + 23);
    ctx.lineTo(px + S / 2, py + 9);
    ctx.lineTo(px + S - 8, py + 23);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(px + 8, py + 23);
    ctx.lineTo(px + S / 2, py + 9);
    ctx.lineTo(px + S / 2 + 1, py + 23);
    ctx.closePath();
    ctx.fill();

    // Door & warm lantern-lit window
    ctx.fillStyle = '#451a03';
    ctx.fillRect(px + 16, py + 31, 6, 11);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 26, py + 31, 5, 5);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(px + 27, py + 32, 2, 2);
  }

  // Waving realm banner on owned Barracks, Villages, Aeries & Harbors
  if (tile.owner && tile.terrain !== 'citadel') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + S - 12, py + 3, 2, 9);
    ctx.fillStyle = REALM_COLORS[tile.owner].banner;
    ctx.fillRect(px + S - 10, py + 3 + flagWave, 7, 4);
  }

  // Capture progress bar if partially captured
  if (tile.capturePoints !== undefined && tile.capturePoints < MAX_CAPTURE_POINTS) {
    const ratio = tile.capturePoints / MAX_CAPTURE_POINTS;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 6, py + 2, S - 12, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 7, py + 3, Math.round((S - 14) * ratio), 3);
  }
}

function drawUnit(
  outCtx: CanvasRenderingContext2D,
  game: GameState | null,
  unit: Unit,
  timeMs: number,
  alpha: number,
  offsetX = 0,
  offsetY = 0,
  hideBadges = false
): void {
  let ctx: CanvasRenderingContext2D = outCtx;
  const px = unit.x * TILE_SIZE + offsetX;
  const py = unit.y * TILE_SIZE + offsetY;
  const isNaval =
    unit.type === 'longship' ||
    unit.type === 'war_galley' ||
    unit.type === 'galleon' ||
    unit.type === 'sea_serpent';
  const isAir =
    unit.type === 'pegasus_skiff' ||
    unit.type === 'gryphon_riders' ||
    unit.type === 'wind_drakes' ||
    unit.type === 'dragon' ||
    unit.type === 'hero_gryphon';
  const polish = getSpritePolishConfig();
  const steppedTick = Math.floor(timeMs / 280 + unit.x * 0.7 + unit.y * 0.5) % 4;
  const bob = unit.acted
    ? 0
    : polish.steppedIdle
      ? isAir
        ? [0, -2, -3, -1][steppedTick]
        : isNaval
          ? steppedTick % 2 === 0
            ? 0
            : 1
          : steppedTick % 2 === 0
            ? 0
            : -1
      : isNaval
        ? Math.round(Math.sin(timeMs / 360 + unit.x * 1.1) * 1.5)
        : isAir
          ? Math.round(Math.sin(timeMs / 210 + unit.x * 0.9) * 2.2)
          : Math.round(Math.sin(timeMs / 260 + unit.x + unit.y * 0.5) * 1.5);
  const stride =
    unit.acted || hideBadges
      ? 0
      : Math.floor(timeMs / 300 + unit.x * 0.7 + unit.y * 0.5) % 2;
  const colors = REALM_COLORS[unit.owner];

  ctx.save();
  ctx.globalAlpha = unit.acted ? alpha * 0.62 : alpha;

  if (isNaval && !hideBadges) {
    // Gentle concentric water-wake ripples pulsing beneath ships
    const ripple = (timeMs / 950 + unit.x * 0.37 + unit.y * 0.23) % 1;
    ctx.save();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = (1 - ripple) * 0.55;
    ctx.beginPath();
    ctx.ellipse(px + 24, py + 40, 12 + ripple * 10, 4 + ripple * 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Grounded 2-layer elliptical shadow (R1-3 terrain tint + R2-6 airborne elevation offset)
  const shadowScale = isAir ? 1 - bob * 0.045 : 1;
  if (polish.contactShadows) {
    const tileTerrain = game?.tiles[unit.y]?.[unit.x]?.terrain;
    drawPolishedContactShadow(
      ctx,
      px,
      py,
      shadowScale,
      isAir,
      isNaval,
      tileTerrain,
      polish.heroicElevation
    );
  } else {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.ellipse(px + 24, py + 40.5, 16 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
    ctx.beginPath();
    ctx.ellipse(px + 24, py + 40, 11.5 * shadowScale, 4 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // R2-3: Subtle base atmosphere micro-FX (dust motes, sea foam, wind wisps, arcane ground sparkles)
  if (polish.baseAtmosphere && !hideBadges) {
    drawBaseAtmosphereFx(ctx, unit, px, py, timeMs, isAir, isNaval);
  }

  const cy = py + bob;

  // R2-6: Subtle Heroic Backlight Rim-Glow behind Heroes (distinct from full Hero Power blaze)
  if (polish.heroicElevation && unit.heroId && !hideBadges) {
    drawHeroicBacklight(ctx, unit, px, cy, timeMs);
  }

  // Hero golden ring under feet (+ blazing elemental flame aura when Hero Power is active!)
  const heroPowerBlazing = Boolean(
    unit.heroId && game?.players[unit.owner].heroPowerActive
  );
  const heroValorReady = Boolean(
    unit.heroId && !heroPowerBlazing && (game?.players[unit.owner].valor ?? 0) >= 100
  );

  if (unit.heroId) {
    if (polish.refinedHeroRing) {
      drawRefinedHeroRing(ctx, unit, px, py, heroPowerBlazing, heroValorReady, timeMs);
    } else {
      ctx.strokeStyle = heroPowerBlazing ? '#ffffff' : heroValorReady ? '#fde047' : '#facc15';
      ctx.lineWidth = heroPowerBlazing ? 3 : 2;
      ctx.beginPath();
      ctx.ellipse(px + 24, py + 40, heroPowerBlazing ? 19 : 17, heroPowerBlazing ? 8 : 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (heroPowerBlazing && !hideBadges) {
      // Flickering elemental fire aura rising behind the Hero silhouette
      const flamePalettes: Record<HeroId, [string, string, string]> = {
        wren: ['#f59e0b', '#facc15', '#fef9c3'],
        percy: ['#0284c7', '#38bdf8', '#e0f2fe'],
        mona: ['#7e22ce', '#c084fc', '#fde047'],
        tilly: ['#2563eb', '#60a5fa', '#fef08a'],
        garrick: ['#b91c1c', '#ef4444', '#facc15'],
        vespera: ['#6b21a8', '#e879f9', '#e0f2fe'],
        kael: ['#c2410c', '#fb923c', '#fde047'],
        malakor: ['#991b1b', '#ef4444', '#a855f7'],
      };
      const [outerC, midC, coreC] = flamePalettes[unit.heroId];
      const cx = px + 24;
      const baseY = py + 39;

      // Soft radial blaze glow behind the Hero
      const glow = ctx.createRadialGradient(cx, py + 24, 4, cx, py + 24, 24);
      glow.addColorStop(0, midC);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.globalAlpha = 0.55 + Math.sin(timeMs / 90) * 0.15;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, py + 24, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 7 flickering pixel-art flame tongues licking upward around the Hero
      for (let i = 0; i < 7; i++) {
        const phase = timeMs / 85 + i * 1.35;
        const fx = px + 8 + i * 5 + Math.round(Math.sin(phase) * 1.5);
        const h = 14 + Math.round((Math.sin(phase * 1.4) + 1) * 7) + (i === 3 ? 6 : i === 2 || i === 4 ? 3 : 0);
        const fy = baseY - h;
        ctx.fillStyle = outerC;
        ctx.fillRect(fx - 1, fy + 2, 5, h - 2);
        ctx.fillStyle = midC;
        ctx.fillRect(fx, fy, 3, h - 4);
        ctx.fillStyle = coreC;
        ctx.fillRect(fx + 1, fy + 2, 2, Math.max(3, h - 10));
      }
    }
  }

  // Draw unit silhouettes into 2x / 3x / R3-6: 4x supersampled HD-2D scratch buffer
  const scratchScale =
    polish.supersample4x && !hideBadges ? 4 : polish.supersample3x && !hideBadges ? 3 : 2;
  const scratch = getSpriteScratch(scratchScale);
  const pad = 2;
  if (scratch) {
    const padSize = (TILE_SIZE + pad * 2) * scratch.scale;
    scratch.rawCtx.clearRect(0, 0, padSize, padSize);
    scratch.rawCtx.save();
    scratch.rawCtx.scale(scratch.scale, scratch.scale);
    scratch.rawCtx.translate(pad - px, pad - cy);
    if (unit.owner === 'ironhold') {
      scratch.rawCtx.translate(px + TILE_SIZE, 0);
      scratch.rawCtx.scale(-1, 1);
      scratch.rawCtx.translate(-px, 0);
    }
    ctx = scratch.rawCtx;
  } else {
    ctx.save();
    if (heroPowerBlazing && !hideBadges) {
      ctx.shadowColor = unit.owner === 'solaria' ? '#fde047' : '#ef4444';
      ctx.shadowBlur = 10;
    }
    if (unit.owner === 'ironhold') {
      ctx.translate(px + TILE_SIZE, 0);
      ctx.scale(-1, 1);
      ctx.translate(-px, 0);
    }
  }

  switch (unit.type) {
    case 'swordsmen': {
      // Sculpted armored legs & boots (2-frame stride)
      ctx.fillStyle = '#334155';
      fillRoundRect(ctx, px + 17.5, cy + 31.5 - stride, 4.2, 8.2, 1.5);
      fillRoundRect(ctx, px + 25.8, cy + 31.5 + stride, 4.2, 8.2 - stride * 0.5, 1.5);
      ctx.fillStyle = '#1e293b';
      fillRoundRect(ctx, px + 16.5, cy + 37.5 - stride, 5.5, 3, 1.2);
      fillRoundRect(ctx, px + 25.5, cy + 37.5, 6, 3, 1.2);
      // Rounded realm surcoat, shading & buckled leather belt
      ctx.fillStyle = colors.dark;
      fillRoundRect(ctx, px + 16.5, cy + 19.5, 15, 13.5, 3.8);
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 17.2, cy + 20, 11.5, 12, 3);
      ctx.fillStyle = '#78350f';
      fillRoundRect(ctx, px + 17, cy + 28, 14, 2.2, 0.8);
      ctx.fillStyle = '#facc15';
      fillRoundRect(ctx, px + 22.5, cy + 27.6, 3.4, 2.8, 0.8);
      // Rounded steel pauldrons with top glint
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(px + 16.8, cy + 21.5, 2.9, 0, Math.PI * 2);
      ctx.arc(px + 30.8, cy + 21.5, 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(px + 16.1, cy + 20.8, 1.1, 0, Math.PI * 2);
      ctx.arc(px + 30.1, cy + 20.8, 1.1, 0, Math.PI * 2);
      ctx.fill();
      // Rounded face & domed open-face steel helmet with noseguard
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(px + 24, cy + 16.2, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(px + 24, cy + 14.5, 5.3, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      fillRoundRect(ctx, px + 18.6, cy + 14.5, 2.6, 4.4, 1);
      fillRoundRect(ctx, px + 23.2, cy + 14.2, 1.8, 3.8, 0.7);
      // Curved heater shield (left hand)
      ctx.fillStyle = colors.dark;
      ctx.beginPath();
      ctx.moveTo(px + 10.5, cy + 21.5);
      ctx.lineTo(px + 19.5, cy + 21.5);
      ctx.lineTo(px + 19.2, cy + 29.5);
      ctx.quadraticCurveTo(px + 15, cy + 35, px + 10.8, cy + 29.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.moveTo(px + 11.6, cy + 22.6);
      ctx.lineTo(px + 18.4, cy + 22.6);
      ctx.lineTo(px + 18.2, cy + 29);
      ctx.quadraticCurveTo(px + 15, cy + 33.4, px + 11.8, cy + 29);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.banner;
      fillRoundRect(ctx, px + 13.5, cy + 24.4, 3, 4.8, 1);
      // Tapered gleaming broadsword with golden crossguard
      ctx.fillStyle = '#ca8a04';
      fillRoundRect(ctx, px + 29.5, cy + 21.5, 7.5, 2.2, 0.8);
      ctx.fillStyle = '#78350f';
      fillRoundRect(ctx, px + 32, cy + 23.5, 2.6, 4, 0.8);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(px + 31.8, cy + 21.5);
      ctx.lineTo(px + 40.5, cy + 7.5);
      ctx.lineTo(px + 34.8, cy + 21.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 33.2, cy + 21);
      ctx.lineTo(px + 40, cy + 8.5);
      ctx.stroke();
      break;
    }

    case 'pikemen': {
      // Braced greaved legs (2-frame stride)
      ctx.fillStyle = '#475569';
      fillRoundRect(ctx, px + 15.2, cy + 31.5 - stride, 4.4, 8.2, 1.5);
      fillRoundRect(ctx, px + 25.8, cy + 31.5 + stride, 4.4, 8.2 - stride * 0.5, 1.5);
      ctx.fillStyle = '#1e293b';
      fillRoundRect(ctx, px + 14.2, cy + 37.5 - stride, 6, 3, 1.2);
      fillRoundRect(ctx, px + 25.5, cy + 37.5, 6.2, 3, 1.2);
      // Rounded heavy brigandine torso & realm tabard
      ctx.fillStyle = '#64748b';
      fillRoundRect(ctx, px + 15.5, cy + 19.5, 15, 13.5, 3.8);
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 18, cy + 20.5, 10, 12, 2.4);
      ctx.fillStyle = colors.banner;
      fillRoundRect(ctx, px + 21, cy + 22.8, 4, 5, 1.2);
      // Rounded face & iconic sculpted wide-brimmed kettle-hat helmet
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(px + 23, cy + 16.5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(px + 23, cy + 14.5, 5.2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.ellipse(px + 23, cy + 14.8, 9.2, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Diagonal long halberd/pike shaft
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(px + 12, cy + 37);
      ctx.lineTo(px + 38.5, cy + 6);
      ctx.stroke();
      // Gleaming halberd spear-point + curved axe blade
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(px + 35, cy + 9);
      ctx.lineTo(px + 42.8, cy + 1.8);
      ctx.lineTo(px + 39.8, cy + 11.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(px + 35.5, cy + 9.5);
      ctx.quadraticCurveTo(px + 41.5, cy + 11, px + 39, cy + 15.5);
      ctx.lineTo(px + 33.5, cy + 12);
      ctx.closePath();
      ctx.fill();
      // Realm tassel
      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.ellipse(px + 32.5, cy + 13.8, 2.2, 3, -0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'outriders': {
      const wave = Math.sin(timeMs / 210) * 1.4;
      // Sleek light scout horse
      drawSculptedHorse(ctx, px, cy, {
        coat: '#92400e',
        coatShade: '#6b2c0a',
        mane: '#292524',
        hoof: '#1c1917',
        barding: colors.dark,
        bardingTrim: colors.light,
        chamfron: '#78350f',
        stride: stride * 1.1,
        wave,
      });
      // Flowing scout cloak + nimble rider
      drawFlowingCape(ctx, px + 18, cy + 14.5, -9, 7, wave, colors.dark, '#0f172a');
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 17.5, cy + 13.5, 9.5, 10, 3);
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(px + 22.5, cy + 10.2, 3.6, 0, Math.PI * 2);
      ctx.fill();
      // Scout leather hood / cap
      ctx.fillStyle = colors.dark;
      ctx.beginPath();
      ctx.arc(px + 22, cy + 9, 3.9, Math.PI * 0.9, Math.PI * 2.05);
      ctx.fill();
      // Short curved cavalry saber
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + 26, cy + 18);
      ctx.quadraticCurveTo(px + 33, cy + 15, px + 37, cy + 9);
      ctx.stroke();
      break;
    }

    case 'knights': {
      const wave = Math.sin(timeMs / 220) * 1.4;
      // Heavy steel-barded warhorse
      drawSculptedHorse(ctx, px, cy, {
        coat: '#64748b',
        coatShade: '#334155',
        mane: '#1e293b',
        hoof: '#0f172a',
        barding: colors.primary,
        bardingTrim: colors.banner,
        chamfron: '#cbd5e1',
        stride: stride * 0.9,
        wave,
      });
      // Flowing helmet plume
      drawFlowingCape(ctx, px + 20, cy + 6.5, -8.5, 4.5, wave, colors.banner, colors.primary);
      // Armored knight rider in saddle
      ctx.fillStyle = '#cbd5e1';
      fillRoundRect(ctx, px + 17.5, cy + 13, 10, 11, 3);
      ctx.fillStyle = '#f8fafc';
      fillRoundRect(ctx, px + 18.5, cy + 13.5, 5.5, 6.5, 2);
      // Rounded steel great-helm + dark visor slit
      ctx.fillStyle = '#e2e8f0';
      fillRoundRect(ctx, px + 18.8, cy + 6.2, 8.4, 7.6, 3);
      ctx.fillStyle = '#0f172a';
      fillRoundRect(ctx, px + 22.5, cy + 9, 4.4, 1.8, 0.7);
      // Curved heater shield on flank
      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.moveTo(px + 14.5, cy + 16);
      ctx.lineTo(px + 22, cy + 16);
      ctx.lineTo(px + 21.8, cy + 22);
      ctx.quadraticCurveTo(px + 18.2, cy + 26, px + 14.8, cy + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.banner;
      fillRoundRect(ctx, px + 16.8, cy + 18, 3, 4.2, 1);
      // Angled tapered jousting lance with fluttering pennant
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px + 24, cy + 19.5);
      ctx.lineTo(px + 43, cy + 3.5);
      ctx.stroke();
      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.moveTo(px + 37, cy + 8.5);
      ctx.lineTo(px + 31, cy + 12 + wave * 0.5);
      ctx.lineTo(px + 35, cy + 10.5);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'war_golem': {
      const coreGlow = 0.75 + Math.sin(timeMs / 240) * 0.25;
      // Massive sculpted stone legs & iron-shod feet
      ctx.fillStyle = '#475569';
      fillRoundRect(ctx, px + 13, cy + 29.5, 7.2, 10, 2.4);
      fillRoundRect(ctx, px + 27.8, cy + 29.5, 7.2, 10, 2.4);
      ctx.fillStyle = '#334155';
      fillRoundRect(ctx, px + 11.8, cy + 36.8, 9.4, 4, 1.6);
      fillRoundRect(ctx, px + 26.8, cy + 36.8, 9.4, 4, 1.6);
      // Broad monolithic stone torso & realm waist sash
      ctx.fillStyle = '#64748b';
      fillRoundRect(ctx, px + 12.5, cy + 13.5, 23, 18, 5.5);
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 14.5, cy + 26, 19, 4.8, 1.8);
      // Hunched boulder shoulder domes & heavy stone gauntlets
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(px + 11.5, cy + 16.5, 5.2, 0, Math.PI * 2);
      ctx.arc(px + 36.5, cy + 16.5, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#475569';
      fillRoundRect(ctx, px + 6.5, cy + 21, 7.2, 11, 3);
      fillRoundRect(ctx, px + 34.3, cy + 20.5, 7.2, 11, 3);
      ctx.fillStyle = '#94a3b8';
      fillRoundRect(ctx, px + 6.5, cy + 27.5, 7.2, 4.5, 2);
      fillRoundRect(ctx, px + 34.3, cy + 27, 7.2, 4.5, 2);
      // Sculpted rune-carved head with glowing arcane eyes
      ctx.fillStyle = '#94a3b8';
      fillRoundRect(ctx, px + 18.8, cy + 6.8, 10.4, 8.2, 3.4);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px + 22, cy + 11, 1.2, 0, Math.PI * 2);
      ctx.arc(px + 26, cy + 11, 1.2, 0, Math.PI * 2);
      ctx.fill();
      // Pulsing radial arcane rune core on chest
      const gCore = ctx.createRadialGradient(px + 24, cy + 20.5, 1, px + 24, cy + 20.5, 6.2);
      gCore.addColorStop(0, '#e0f2fe');
      gCore.addColorStop(0.55, `rgba(56, 189, 248, ${coreGlow.toFixed(2)})`);
      gCore.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = gCore;
      ctx.beginPath();
      ctx.arc(px + 24, cy + 20.5, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(px + 24, cy + 20.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'ballista': {
      // Heavy timber carriage tilted slightly upward
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px + 9, cy + 31);
      ctx.lineTo(px + 36, cy + 20);
      ctx.stroke();
      ctx.lineCap = 'butt';
      // Support strut & realm banner cloth
      ctx.fillStyle = '#92400e';
      fillRoundRect(ctx, px + 22, cy + 24, 4.2, 9, 1.2);
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 14.5, cy + 25, 11.5, 5.2, 1.5);
      // Two spoked wooden wheels with iron rims
      for (const wx of [14, 30]) {
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.arc(px + wx, cy + 34, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px + wx - 4, cy + 34);
        ctx.lineTo(px + wx + 4, cy + 34);
        ctx.moveTo(px + wx, cy + 30);
        ctx.lineTo(px + wx, cy + 38);
        ctx.stroke();
      }
      // Curved torsion crossbow arms
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px + 27, cy + 11);
      ctx.quadraticCurveTo(px + 35.5, cy + 19, px + 29, cy + 27);
      ctx.stroke();
      ctx.lineCap = 'butt';
      // Taut bowstring
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(px + 27, cy + 11);
      ctx.lineTo(px + 15, cy + 26);
      ctx.lineTo(px + 29, cy + 27);
      ctx.stroke();
      // Loaded heavy siege bolt + iron arrowhead + fletching
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px + 15, cy + 26);
      ctx.lineTo(px + 42, cy + 14);
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(px + 44.5, cy + 13);
      ctx.lineTo(px + 38, cy + 13);
      ctx.lineTo(px + 40, cy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.banner;
      fillRoundRect(ctx, px + 12.5, cy + 24.8, 4.2, 3, 1);
      break;
    }

    case 'battle_mage': {
      const orbPulse = 0.7 + Math.sin(timeMs / 200) * 0.3;
      // Dark boots peeking below robe
      ctx.fillStyle = '#1e293b';
      fillRoundRect(ctx, px + 16.5, cy + 36, 4.5, 4, 1.5);
      fillRoundRect(ctx, px + 24.5, cy + 36, 4.5, 4, 1.5);
      // Graceful flared wizard robe with gold hem & stole
      ctx.fillStyle = colors.dark;
      ctx.beginPath();
      ctx.moveTo(px + 16.5, cy + 18.5);
      ctx.lineTo(px + 29.5, cy + 18.5);
      ctx.quadraticCurveTo(px + 32, cy + 28, px + 33, cy + 37.5);
      ctx.quadraticCurveTo(px + 23, cy + 39.5, px + 13, cy + 37.5);
      ctx.quadraticCurveTo(px + 14, cy + 28, px + 16.5, cy + 18.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 18.2, cy + 19.5, 9.6, 17, 3);
      ctx.fillStyle = '#facc15';
      fillRoundRect(ctx, px + 21.2, cy + 20, 3.6, 14.5, 1.2);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px + 14.5, cy + 36.2);
      ctx.quadraticCurveTo(px + 23, cy + 38.2, px + 31.5, cy + 36.2);
      ctx.stroke();
      // Rounded face & flowing silver wizard beard
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(px + 23, cy + 16.5, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(px + 19.5, cy + 17.5);
      ctx.quadraticCurveTo(px + 23, cy + 24.5, px + 26.5, cy + 17.5);
      ctx.closePath();
      ctx.fill();
      // Sculpted wide-brimmed pointed wizard hat
      ctx.fillStyle = colors.dark;
      ctx.beginPath();
      ctx.ellipse(px + 23, cy + 14.8, 11, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px + 15.5, cy + 14.5);
      ctx.quadraticCurveTo(px + 20, cy + 6.5, px + 22.5, cy + 3.5);
      ctx.lineTo(px + 18, cy + 5.2);
      ctx.quadraticCurveTo(px + 26.5, cy + 8.5, px + 30.2, cy + 14.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      fillRoundRect(ctx, px + 17, cy + 12.2, 12, 2, 0.8);
      // Gnarled wooden staff + glowing radial arcane orb
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(px + 35, cy + 38);
      ctx.lineTo(px + 35.5, cy + 13);
      ctx.stroke();
      ctx.fillStyle = `rgba(56, 189, 248, ${(orbPulse * 0.5).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px + 35.5, cy + 10, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px + 35.5, cy + 10, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px + 34.4, cy + 8.8, 1.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'hero_paladin': {
      const capeWave = Math.sin(timeMs / 210) * 1.8;
      if (unit.heroId === 'tilly') {
        // --- TILLY: Storm-Cavalry Champion on Sculpted Chestnut Charger with Storm-Lance ---
        drawSculptedHorse(ctx, px, cy, {
          coat: '#9a3412',
          coatShade: '#5c1d0a',
          mane: '#292524',
          hoof: '#0f172a',
          barding: '#0284c7',
          bardingTrim: '#38bdf8',
          chamfron: '#f8fafc',
          stride: stride * 1.2,
          wave: capeWave,
          prancing: true,
        });

        // Windswept crimson-gold cavalier scarf
        drawFlowingCape(ctx, px + 18, cy + 14.5, -12, 6, capeWave, '#ef4444', '#991b1b', '#facc15');

        // Sculpted light-cavalry breastplate & pauldrons
        ctx.fillStyle = '#0369a1';
        fillRoundRect(ctx, px + 16.5, cy + 13.5, 11, 10.5, 3);
        ctx.fillStyle = '#38bdf8';
        fillRoundRect(ctx, px + 17.5, cy + 14, 7.5, 6.5, 2.2);
        ctx.fillStyle = '#facc15';
        fillRoundRect(ctx, px + 17, cy + 20.5, 10, 2, 0.8);
        // Rounded shoulder pauldron
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(px + 18, cy + 15.5, 2.7, 0, Math.PI * 2);
        ctx.fill();

        // Tilly's rounded head, warm rich brown windswept ponytail & white-gold headband
        ctx.fillStyle = '#5c3317';
        ctx.beginPath();
        ctx.moveTo(px + 18.5, cy + 8.5);
        ctx.quadraticCurveTo(px + 11.5, cy + 7.5 + capeWave * 0.6, px + 10.5 + capeWave * 0.5, cy + 13.5);
        ctx.quadraticCurveTo(px + 15.5, cy + 13, px + 19, cy + 11);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(px + 22.5, cy + 10.2, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(px + 24.4, cy + 10.2, 0.95, 0, Math.PI * 2);
        ctx.fill();
        // Rich brown hair crown + bangs
        ctx.fillStyle = '#5c3317';
        ctx.beginPath();
        ctx.arc(px + 21.8, cy + 8.6, 4.1, Math.PI * 0.85, Math.PI * 2.05);
        ctx.fill();
        // White-gold headband
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px + 22.2, cy + 9.2, 3.8, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();

        // Forward-couched crackling cyan Storm-Lance + fluttering pennant
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(px + 18, cy + 19);
        ctx.lineTo(px + 37, cy + 13.5);
        ctx.stroke();
        // Gleaming tapered lance head
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(px + 34, cy + 12.2);
        ctx.lineTo(px + 46.5, cy + 10.6);
        ctx.lineTo(px + 35.5, cy + 15.6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px + 35, cy + 13.9);
        ctx.lineTo(px + 46, cy + 10.8);
        ctx.stroke();
        // Crimson-gold lance pennant
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(px + 34, cy + 14.8);
        ctx.lineTo(px + 26, cy + 18.5 + capeWave * 0.6);
        ctx.lineTo(px + 31, cy + 15.8);
        ctx.closePath();
        ctx.fill();
      } else {
        // --- WREN: Sun-Paladin Princess on Sculpted White Destrier with Sun-Shield & Greatsword ---
        drawSculptedHorse(ctx, px, cy, {
          coat: '#f8fafc',
          coatShade: '#cbd5e1',
          mane: '#e2e8f0',
          hoof: '#334155',
          barding: '#1d4ed8',
          bardingTrim: '#facc15',
          chamfron: '#facc15',
          stride: stride * 0.9,
          wave: capeWave,
        });
        // Golden sun emblem on horse barding
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(px + 22, cy + 27.5, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Flowing royal blue paladin cape with gold trim
        drawFlowingCape(ctx, px + 18, cy + 14.5, -11, 10, capeWave, '#2563eb', '#1e3a8a', '#facc15');

        // Sculpted silver-and-gold paladin plate torso
        ctx.fillStyle = '#cbd5e1';
        fillRoundRect(ctx, px + 16.5, cy + 13.5, 11.5, 11, 3.2);
        ctx.fillStyle = '#f8fafc';
        fillRoundRect(ctx, px + 17.5, cy + 14, 6.5, 7, 2);
        ctx.fillStyle = '#2563eb';
        fillRoundRect(ctx, px + 19.5, cy + 15.5, 5.5, 7, 1.5);
        ctx.fillStyle = '#facc15';
        fillRoundRect(ctx, px + 17, cy + 20.8, 10.5, 1.8, 0.7);
        // Gleaming golden pauldrons
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(px + 18, cy + 15.2, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(px + 17.4, cy + 14.5, 1.1, 0, Math.PI * 2);
        ctx.fill();

        // Wren's rounded face, flowing bright golden-blonde hair & royal crown
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(px + 19, cy + 8.5);
        ctx.quadraticCurveTo(px + 13.5, cy + 10.5 + capeWave * 0.4, px + 14.5, cy + 16.5);
        ctx.quadraticCurveTo(px + 18.5, cy + 15.5, px + 20, cy + 11);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(px + 22.5, cy + 10.2, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(px + 24.3, cy + 10.2, 0.95, 0, Math.PI * 2);
        ctx.fill();
        // Bright blonde crown-braid hair
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px + 22, cy + 8.6, 4.2, Math.PI * 0.85, Math.PI * 2.05);
        ctx.fill();
        // Sculpted golden royal crown
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.moveTo(px + 18.5, cy + 6.8);
        ctx.lineTo(px + 19.5, cy + 3.6);
        ctx.lineTo(px + 21.3, cy + 5.4);
        ctx.lineTo(px + 22.6, cy + 2.6);
        ctx.lineTo(px + 24, cy + 5.4);
        ctx.lineTo(px + 25.6, cy + 3.8);
        ctx.lineTo(px + 26.2, cy + 6.8);
        ctx.closePath();
        ctx.fill();

        // Curved heater Sun-Shield on flank
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(px + 14.5, cy + 16.5);
        ctx.lineTo(px + 22.5, cy + 16.5);
        ctx.lineTo(px + 22.2, cy + 22.5);
        ctx.quadraticCurveTo(px + 18.5, cy + 26.8, px + 14.8, cy + 22.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1d4ed8';
        ctx.beginPath();
        ctx.moveTo(px + 15.8, cy + 17.8);
        ctx.lineTo(px + 21.2, cy + 17.8);
        ctx.lineTo(px + 21, cy + 22);
        ctx.quadraticCurveTo(px + 18.5, cy + 25, px + 16, cy + 22);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px + 18.5, cy + 20.5, 1.7, 0, Math.PI * 2);
        ctx.fill();

        // Raised gleaming tapered Sunblade greatsword
        ctx.fillStyle = '#ca8a04';
        fillRoundRect(ctx, px + 26.5, cy + 14.8, 7.5, 2.2, 0.9);
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(px + 28.6, cy + 14.8);
        ctx.lineTo(px + 30.2, cy + 1.5);
        ctx.lineTo(px + 32, cy + 14.8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.moveTo(px + 29.4, cy + 14.5);
        ctx.lineTo(px + 30.2, cy + 2.5);
        ctx.lineTo(px + 30.9, cy + 14.5);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'hero_warlord': {
      const capeWave = Math.sin(timeMs / 210) * 1.8;
      if (unit.heroId === 'kael') {
        // --- HIGH ARTIFICER KAEL: Sculpted Bronze Steam-Forged Exo-Knight with Furnace Core ---
        const puff = Math.sin(timeMs / 170) * 2;
        // Twin brass exhaust stacks + rising steam puffs
        ctx.fillStyle = '#475569';
        fillRoundRect(ctx, px + 9.5, cy + 7.5, 4.2, 9, 1.4);
        fillRoundRect(ctx, px + 32.3, cy + 7.5, 4.2, 9, 1.4);
        ctx.fillStyle = '#cbd5e1';
        fillRoundRect(ctx, px + 8.8, cy + 6.5, 5.6, 2.2, 0.8);
        fillRoundRect(ctx, px + 31.6, cy + 6.5, 5.6, 2.2, 0.8);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
        ctx.beginPath();
        ctx.arc(px + 11.5, cy + 4 + puff * 0.5, 2.2, 0, Math.PI * 2);
        ctx.arc(px + 34.5, cy + 3.5 - puff * 0.5, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Heavy armored exo-legs & iron greaves
        ctx.fillStyle = '#451a03';
        fillRoundRect(ctx, px + 13.5, cy + 30, 6.8, 9.5, 2.2);
        fillRoundRect(ctx, px + 25.7, cy + 30, 6.8, 9.5, 2.2);
        ctx.fillStyle = '#1c1917';
        fillRoundRect(ctx, px + 12, cy + 37, 9, 3.8, 1.5);
        fillRoundRect(ctx, px + 25, cy + 37, 9, 3.8, 1.5);

        // Sculpted domed bronze breastplate & boiler pauldrons
        ctx.fillStyle = '#78350f';
        fillRoundRect(ctx, px + 11, cy + 14, 24, 18, 6);
        ctx.fillStyle = '#b45309';
        fillRoundRect(ctx, px + 13, cy + 15.5, 20, 14.5, 5);
        ctx.fillStyle = '#d97706';
        fillRoundRect(ctx, px + 14.5, cy + 16, 10, 5.5, 2.5);
        // Rounded riveted shoulder domes
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.arc(px + 11.5, cy + 17.5, 4.5, 0, Math.PI * 2);
        ctx.arc(px + 34.5, cy + 17.5, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Glowing radial furnace core
        const coreGlow = ctx.createRadialGradient(px + 23, cy + 23.5, 1, px + 23, cy + 23.5, 6.5);
        coreGlow.addColorStop(0, '#fef08a');
        coreGlow.addColorStop(0.5, '#f97316');
        coreGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(px + 23, cy + 23.5, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px + 23, cy + 23.5, 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Domed artificer helm & glowing cyan visor goggles
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(px + 23, cy + 11.5, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        fillRoundRect(ctx, px + 18.8, cy + 10, 8.4, 3, 1.4);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(px + 21, cy + 11.5, 1.3, 0, Math.PI * 2);
        ctx.arc(px + 25, cy + 11.5, 1.3, 0, Math.PI * 2);
        ctx.fill();

        // Blazing Runic Forge-Hammer
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(px + 37.5, cy + 37);
        ctx.lineTo(px + 37.5, cy + 9);
        ctx.stroke();
        ctx.fillStyle = '#475569';
        fillRoundRect(ctx, px + 31.5, cy + 5.5, 12, 7.2, 2);
        ctx.fillStyle = '#f97316';
        fillRoundRect(ctx, px + 34.5, cy + 7.5, 6, 3.2, 1.2);
      } else if (unit.heroId === 'malakor') {
        // --- HIGH REGENT MALAKOR: Sculpted Obsidian Dread Sovereign with Flaming Runeblade ---
        drawFlowingCape(ctx, px + 16, cy + 15, -12, 23, capeWave, '#7e22ce', '#3b0764', '#ef4444');

        // Obsidian greaves & armored boots
        ctx.fillStyle = '#1e1b4b';
        fillRoundRect(ctx, px + 15, cy + 29.5, 6, 10, 2);
        fillRoundRect(ctx, px + 26, cy + 29.5, 6, 10, 2);
        ctx.fillStyle = '#0f172a';
        fillRoundRect(ctx, px + 14, cy + 37, 7.5, 3.5, 1.4);
        fillRoundRect(ctx, px + 25.5, cy + 37, 7.5, 3.5, 1.4);

        // Sculpted obsidian-and-crimson royal breastplate
        ctx.fillStyle = '#0f172a';
        fillRoundRect(ctx, px + 13, cy + 14.5, 20.5, 16.5, 5);
        ctx.fillStyle = '#991b1b';
        fillRoundRect(ctx, px + 16.5, cy + 16.5, 13.5, 12, 3.5);
        ctx.fillStyle = '#dc2626';
        fillRoundRect(ctx, px + 18, cy + 17.2, 6, 7.5, 2);
        ctx.fillStyle = '#facc15';
        fillRoundRect(ctx, px + 14.5, cy + 27, 17.5, 2.2, 0.9);

        // Spiked obsidian pauldrons
        ctx.fillStyle = '#312e81';
        ctx.beginPath();
        ctx.moveTo(px + 8, cy + 13);
        ctx.quadraticCurveTo(px + 11, cy + 11, px + 16, cy + 14.5);
        ctx.lineTo(px + 14.5, cy + 20.5);
        ctx.quadraticCurveTo(px + 9.5, cy + 19.5, px + 8, cy + 13);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(px + 38.5, cy + 13);
        ctx.quadraticCurveTo(px + 35.5, cy + 11, px + 30.5, cy + 14.5);
        ctx.lineTo(px + 32, cy + 20.5);
        ctx.quadraticCurveTo(px + 37, cy + 19.5, px + 38.5, cy + 13);
        ctx.closePath();
        ctx.fill();

        // Obsidian dread-helm, glowing crimson eyes & tall spiked imperial crown
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(px + 23.2, cy + 11.5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(px + 21.3, cy + 11.8, 1.15, 0, Math.PI * 2);
        ctx.arc(px + 25.2, cy + 11.8, 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(px + 17.5, cy + 8);
        ctx.lineTo(px + 18.2, cy + 2.5);
        ctx.lineTo(px + 20.6, cy + 6);
        ctx.lineTo(px + 23.2, cy + 1.2);
        ctx.lineTo(px + 25.8, cy + 6);
        ctx.lineTo(px + 28.2, cy + 2.5);
        ctx.lineTo(px + 28.9, cy + 8);
        ctx.closePath();
        ctx.fill();

        // Towering Flaming Crimson Runeblade
        ctx.fillStyle = '#facc15';
        fillRoundRect(ctx, px + 31.5, cy + 19.5, 8.5, 2.4, 1);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(px + 33.8, cy + 19.5);
        ctx.lineTo(px + 35.8, cy + 1.8);
        ctx.lineTo(px + 37.8, cy + 19.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(px + 34.8, cy + 19);
        ctx.lineTo(px + 35.8, cy + 4);
        ctx.lineTo(px + 36.8, cy + 19);
        ctx.closePath();
        ctx.fill();
      } else {
        // --- WARDEN GARRICK: Sculpted Ironhold Warlord with Horned Greathelm & Battle-Maul ---
        drawFlowingCape(ctx, px + 16, cy + 15.5, -10.5, 21, capeWave, '#991b1b', '#450a0a', '#cbd5e1');

        // Heavy steel greaves & boots
        ctx.fillStyle = '#334155';
        fillRoundRect(ctx, px + 15, cy + 30.5, 6.2, 9.5, 2);
        fillRoundRect(ctx, px + 25.8, cy + 30.5, 6.2, 9.5, 2);
        ctx.fillStyle = '#0f172a';
        fillRoundRect(ctx, px + 14, cy + 37, 7.6, 3.6, 1.4);
        fillRoundRect(ctx, px + 25.4, cy + 37, 7.6, 3.6, 1.4);

        // Broad fortress breastplate & beveled steel pauldrons
        ctx.fillStyle = '#475569';
        fillRoundRect(ctx, px + 13.5, cy + 15.5, 19.5, 16, 4.8);
        ctx.fillStyle = colors.primary;
        fillRoundRect(ctx, px + 16.8, cy + 17.5, 13, 11.5, 3);
        ctx.fillStyle = '#facc15';
        fillRoundRect(ctx, px + 15, cy + 27.5, 16.5, 2.2, 0.9);
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(px + 13, cy + 18, 4, 0, Math.PI * 2);
        ctx.arc(px + 33.5, cy + 18, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(px + 12.2, cy + 17, 1.5, 0, Math.PI * 2);
        ctx.arc(px + 32.7, cy + 17, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Curved golden war-horns + rounded steel greathelm + glowing crimson visor
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(px + 18.5, cy + 9.5);
        ctx.quadraticCurveTo(px + 13, cy + 8.5, px + 12.5, cy + 3.8);
        ctx.quadraticCurveTo(px + 15.8, cy + 6.8, px + 19.5, cy + 7.5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(px + 28, cy + 9.5);
        ctx.quadraticCurveTo(px + 33.5, cy + 8.5, px + 34, cy + 3.8);
        ctx.quadraticCurveTo(px + 30.7, cy + 6.8, px + 27, cy + 7.5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(px + 23.2, cy + 11.5, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        fillRoundRect(ctx, px + 18.8, cy + 10.6, 8.8, 2.8, 1.2);
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.arc(px + 21.4, cy + 12, 1, 0, Math.PI * 2);
        ctx.arc(px + 25.1, cy + 12, 1, 0, Math.PI * 2);
        ctx.fill();

        // Massive sculpted Iron Battle-Maul
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(px + 37.5, cy + 38);
        ctx.lineTo(px + 37.5, cy + 11);
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        fillRoundRect(ctx, px + 31.2, cy + 5.8, 12.8, 8.2, 2.2);
        ctx.fillStyle = '#cbd5e1';
        fillRoundRect(ctx, px + 32.2, cy + 6.5, 10.8, 2.6, 1);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(px + 36, cy + 5.8);
        ctx.lineTo(px + 37.6, cy + 2.8);
        ctx.lineTo(px + 39.2, cy + 5.8);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'war_wagon': {
      // Sculpted armored covered medieval transport wagon
      ctx.fillStyle = '#78350f';
      fillRoundRect(ctx, px + 7.5, cy + 25, 33, 9.5, 2.5);
      // Curved canvas canopy & realm side-panel
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(px + 9.5, cy + 22);
      ctx.quadraticCurveTo(px + 10.5, cy + 11, px + 24, cy + 11);
      ctx.quadraticCurveTo(px + 37.5, cy + 11, px + 38.5, cy + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 9.5, cy + 16.5, 29, 9.5, 2.5);
      ctx.fillStyle = colors.banner;
      fillRoundRect(ctx, px + 9.5, cy + 22.2, 29, 2.6, 1);
      // Spoked iron-rimmed wheels
      for (const wx of [14, 34]) {
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.arc(px + wx, cy + 35, 5.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px + wx - 4, cy + 35);
        ctx.lineTo(px + wx + 4, cy + 35);
        ctx.moveTo(px + wx, cy + 31);
        ctx.lineTo(px + wx, cy + 39);
        ctx.stroke();
      }
      break;
    }

    case 'trebuchet': {
      // Heavy timber base beam
      ctx.fillStyle = '#78350f';
      fillRoundRect(ctx, px + 7.5, cy + 32, 33, 5.2, 1.8);
      // A-frame struts
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px + 13.5, cy + 33);
      ctx.lineTo(px + 24, cy + 13.5);
      ctx.lineTo(px + 34.5, cy + 33);
      ctx.stroke();
      // Long tapered throwing arm
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 10, cy + 22);
      ctx.lineTo(px + 39, cy + 7);
      ctx.stroke();
      ctx.lineCap = 'butt';
      // Swinging armored counterweight basket
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 28.5, cy + 16, 9.5, 10.5, 2.4);
      ctx.fillStyle = '#cbd5e1';
      fillRoundRect(ctx, px + 30.5, cy + 18, 5.5, 6.5, 1.5);
      // Sling cord & shaded stone boulder
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(px + 10, cy + 22);
      ctx.lineTo(px + 10, cy + 26);
      ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(px + 10, cy + 26, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(px + 8.8, cy + 24.8, 1.7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pegasus_skiff': {
      const flap = Math.sin(timeMs / 150) * 4;
      // Far feathered wing
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(px + 23, cy + 20);
      ctx.quadraticCurveTo(px + 31, cy + 6 + flap * 0.7, px + 38, cy + 8 + flap);
      ctx.quadraticCurveTo(px + 33, cy + 17 + flap * 0.4, px + 27, cy + 21);
      ctx.closePath();
      ctx.fill();
      // Graceful winged Pegasus body, arched neck & tail
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(px + 12, cy + 24);
      ctx.quadraticCurveTo(px + 5, cy + 25, px + 6.5, cy + 31);
      ctx.quadraticCurveTo(px + 10, cy + 29, px + 13, cy + 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(px + 22, cy + 25.5, 10.5, 4.8, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px + 28, cy + 25);
      ctx.quadraticCurveTo(px + 30, cy + 16, px + 34, cy + 13.5);
      ctx.lineTo(px + 40.5, cy + 16.5);
      ctx.quadraticCurveTo(px + 40.5, cy + 19, px + 38, cy + 19.5);
      ctx.lineTo(px + 34, cy + 19);
      ctx.lineTo(px + 32, cy + 26);
      ctx.closePath();
      ctx.fill();
      // Realm saddle harness
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 16.5, cy + 21, 11.5, 7.5, 2.2);
      ctx.fillStyle = '#facc15';
      fillRoundRect(ctx, px + 18.5, cy + 23.2, 7.5, 3, 1);
      // Foreground curved feathered wing
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(px + 19, cy + 23);
      ctx.quadraticCurveTo(px + 9, cy + 13 + flap, px + 6.5, cy + 6 + flap);
      ctx.quadraticCurveTo(px + 16, cy + 8 + flap * 0.7, px + 26, cy + 19.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(px + 18, cy + 21);
      ctx.quadraticCurveTo(px + 11, cy + 14 + flap * 0.85, px + 9, cy + 9 + flap);
      ctx.quadraticCurveTo(px + 16, cy + 12 + flap * 0.6, px + 23, cy + 19);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'gryphon_riders': {
      const flap = Math.sin(timeMs / 140) * 4;
      // Sculpted golden gryphon body & snow-white eagle chest
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(px + 20, cy + 26.5, 10.5, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(px + 29.5, cy + 22, 5.2, 6.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px + 33, cy + 17.5, 3.8, 0, Math.PI * 2);
      ctx.fill();
      // Hooked golden beak & eye
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(px + 35.8, cy + 16.5);
      ctx.quadraticCurveTo(px + 41, cy + 17, px + 40, cy + 20.5);
      ctx.lineTo(px + 35.8, cy + 19.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(px + 34.2, cy + 17.2, 0.95, 0, Math.PI * 2);
      ctx.fill();
      // Armored rider + sky-lance
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 17.5, cy + 14, 8.5, 9.5, 2.6);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(px + 22, cy + 11.2, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + 24, cy + 16);
      ctx.lineTo(px + 40, cy + 11.5);
      ctx.stroke();
      // Sweeping curved feathered wing
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.moveTo(px + 18, cy + 23.5);
      ctx.quadraticCurveTo(px + 8, cy + 13 + flap, px + 6, cy + 6 + flap);
      ctx.quadraticCurveTo(px + 16, cy + 9 + flap * 0.7, px + 26, cy + 19.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(px + 17, cy + 21);
      ctx.quadraticCurveTo(px + 10.5, cy + 14.5 + flap * 0.85, px + 8.5, cy + 9 + flap);
      ctx.quadraticCurveTo(px + 15.5, cy + 12 + flap * 0.6, px + 23, cy + 19);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'wind_drakes': {
      const flap = Math.sin(timeMs / 120) * 4;
      // Sleek streamlined aerial interceptor drake
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.ellipse(px + 21, cy + 24.5, 12.5, 3.8, -0.05, 0, Math.PI * 2);
      ctx.fill();
      // Tail fin
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(px + 9, cy + 24.5);
      ctx.lineTo(px + 3.5, cy + 21.5);
      ctx.lineTo(px + 5.5, cy + 27.5);
      ctx.closePath();
      ctx.fill();
      // Streamlined crested head & glowing eye
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.moveTo(px + 30, cy + 24);
      ctx.quadraticCurveTo(px + 33, cy + 17, px + 41.5, cy + 18.5);
      ctx.quadraticCurveTo(px + 41, cy + 23, px + 32.5, cy + 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(px + 37, cy + 19.5, 1.2, 0, Math.PI * 2);
      ctx.fill();
      // Swept interceptor wings with lighter edge
      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.moveTo(px + 16, cy + 23);
      ctx.quadraticCurveTo(px + 7, cy + 12 + flap, px + 4.5, cy + 5 + flap);
      ctx.quadraticCurveTo(px + 17, cy + 9 + flap * 0.7, px + 29, cy + 20.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.light;
      ctx.beginPath();
      ctx.moveTo(px + 16, cy + 21);
      ctx.quadraticCurveTo(px + 10, cy + 13 + flap * 0.85, px + 8, cy + 8.5 + flap);
      ctx.quadraticCurveTo(px + 17, cy + 12 + flap * 0.6, px + 26, cy + 19.8);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'dragon': {
      const flap = Math.sin(timeMs / 170) * 4.2;
      // Far dark bat-wing behind body
      ctx.fillStyle = colors.dark;
      ctx.beginPath();
      ctx.moveTo(px + 22, cy + 22);
      ctx.quadraticCurveTo(px + 28, cy + 6 + flap * 0.7, px + 36, cy + 7 + flap);
      ctx.quadraticCurveTo(px + 32, cy + 15 + flap * 0.4, px + 26, cy + 22);
      ctx.closePath();
      ctx.fill();
      // Coiled tail + muscular scaled wyrm torso
      ctx.strokeStyle = colors.dark;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px + 13, cy + 27);
      ctx.quadraticCurveTo(px + 4, cy + 29, px + 6.5, cy + 35);
      ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.ellipse(px + 22, cy + 27, 11.5, 5.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      // Armored belly plates
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(px + 22.5, cy + 30.2, 8.5, 2.2, 0, 0, Math.PI);
      ctx.fill();
      // Curved serpentine neck & horned dragon head
      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.moveTo(px + 29, cy + 26);
      ctx.quadraticCurveTo(px + 30, cy + 15, px + 34, cy + 12.5);
      ctx.lineTo(px + 42.5, cy + 14.5);
      ctx.quadraticCurveTo(px + 43, cy + 19, px + 38.5, cy + 19.5);
      ctx.lineTo(px + 35, cy + 19);
      ctx.quadraticCurveTo(px + 35, cy + 24, px + 33, cy + 27.5);
      ctx.closePath();
      ctx.fill();
      // Swept golden horns & glowing eye
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(px + 33.5, cy + 13);
      ctx.lineTo(px + 29.5, cy + 7.5);
      ctx.lineTo(px + 35.8, cy + 12.2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px + 38.5, cy + 15.2, 1.2, 0, Math.PI * 2);
      ctx.fill();
      // Flickering flame breath at snout
      ctx.fillStyle = stride ? '#facc15' : '#fb923c';
      ctx.beginPath();
      ctx.ellipse(px + 44, cy + 16.5, 3 + stride * 0.8, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sweeping foreground bat-wing with scalloped membrane
      ctx.fillStyle = colors.dark;
      ctx.beginPath();
      ctx.moveTo(px + 18, cy + 24);
      ctx.quadraticCurveTo(px + 7, cy + 11 + flap, px + 4, cy + 4 + flap);
      ctx.quadraticCurveTo(px + 16, cy + 6 + flap * 0.7, px + 27, cy + 19.5);
      ctx.quadraticCurveTo(px + 20, cy + 18 + flap * 0.3, px + 18, cy + 24);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'longship': {
      // Sculpted curved Viking transport hull with dragon prow
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(px + 6, cy + 27);
      ctx.quadraticCurveTo(px + 24, cy + 30, px + 40, cy + 25.5);
      ctx.quadraticCurveTo(px + 37, cy + 35.5, px + 24, cy + 36);
      ctx.quadraticCurveTo(px + 10, cy + 35.5, px + 6, cy + 27);
      ctx.closePath();
      ctx.fill();
      // Swept dragon figurehead prow
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.moveTo(px + 37, cy + 27);
      ctx.quadraticCurveTo(px + 41, cy + 21, px + 42.5, cy + 16.5);
      ctx.lineTo(px + 39.5, cy + 18);
      ctx.quadraticCurveTo(px + 37.5, cy + 22, px + 35, cy + 27);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(px + 41.5, cy + 17.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Row of round realm shields with golden bosses
      for (const sx of [13, 20, 27, 33.5]) {
        ctx.fillStyle = colors.primary;
        ctx.beginPath();
        ctx.arc(px + sx, cy + 29.2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = colors.banner;
        ctx.beginPath();
        ctx.arc(px + sx, cy + 29.2, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Mast & gently billowing sail
      ctx.fillStyle = '#451a03';
      fillRoundRect(ctx, px + 22, cy + 10.5, 2.2, 17, 0.8);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(px + 15.5, cy + 12.5);
      ctx.quadraticCurveTo(px + 23, cy + 11.5, px + 30.5, cy + 12.5);
      ctx.quadraticCurveTo(px + 32.5, cy + 17, px + 30.5, cy + 21.5);
      ctx.quadraticCurveTo(px + 23, cy + 20.5, px + 15.5, cy + 21.5);
      ctx.quadraticCurveTo(px + 17.5, cy + 17, px + 15.5, cy + 12.5);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'war_galley': {
      // Sleek curved oared warship hull with bronze ram
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(px + 6.5, cy + 27.5);
      ctx.quadraticCurveTo(px + 23, cy + 29, px + 39, cy + 27.5);
      ctx.quadraticCurveTo(px + 36, cy + 35.5, px + 22.5, cy + 35.8);
      ctx.quadraticCurveTo(px + 9.5, cy + 35.5, px + 6.5, cy + 27.5);
      ctx.closePath();
      ctx.fill();
      // Bronze beak ram
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(px + 37.5, cy + 29.5);
      ctx.lineTo(px + 45, cy + 31.5);
      ctx.lineTo(px + 36.5, cy + 33.5);
      ctx.closePath();
      ctx.fill();
      // Sweeping oars (2-frame rowing stroke)
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.6;
      const oarSweep = stride ? -2 : 2;
      for (const ox of [12, 18, 24, 30]) {
        ctx.beginPath();
        ctx.moveTo(px + ox, cy + 33);
        ctx.lineTo(px + ox - 3 + oarSweep, cy + 40);
        ctx.stroke();
      }
      // Animated sea-foam wake
      ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
      fillRoundRect(ctx, px + 8 + stride * 2, cy + 36.2, 12, 2.2, 1);
      fillRoundRect(ctx, px + 25 - stride * 2, cy + 36.2, 11, 2.2, 1);
      // Tall billowing realm square sail
      ctx.fillStyle = '#451a03';
      fillRoundRect(ctx, px + 22, cy + 6.5, 2.2, 21.5, 0.8);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(px + 13, cy + 8.5);
      ctx.quadraticCurveTo(px + 23, cy + 7.5, px + 32, cy + 8.5);
      ctx.quadraticCurveTo(px + 34.5, cy + 15.5, px + 32, cy + 23);
      ctx.quadraticCurveTo(px + 23, cy + 21.5, px + 13, cy + 23);
      ctx.quadraticCurveTo(px + 15.5, cy + 15.5, px + 13, cy + 8.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 14.5, cy + 14, 17, 4, 1.2);
      break;
    }

    case 'galleon': {
      // Grand multi-masted dreadnought flagship with curved hull & stern castle
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.moveTo(px + 5.5, cy + 25);
      ctx.lineTo(px + 42.5, cy + 25.5);
      ctx.quadraticCurveTo(px + 39.5, cy + 37, px + 24, cy + 37.5);
      ctx.quadraticCurveTo(px + 8.5, cy + 37, px + 5.5, cy + 25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#78350f';
      fillRoundRect(ctx, px + 5.5, cy + 19.5, 12.5, 8, 2);
      // Golden cannon ports
      ctx.fillStyle = '#facc15';
      for (const cx of [14, 21, 28, 35]) {
        ctx.beginPath();
        ctx.arc(px + cx, cy + 31.2, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      // Twin masts & billowing sails with realm stripes
      const drawSail = (sx: number, sy: number, sw: number, sh: number) => {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + sw / 2, sy - 1.2, sx + sw, sy);
        ctx.quadraticCurveTo(sx + sw + 2.5, sy + sh / 2, sx + sw, sy + sh);
        ctx.quadraticCurveTo(sx + sw / 2, sy + sh - 1.2, sx, sy + sh);
        ctx.quadraticCurveTo(sx + 2, sy + sh / 2, sx, sy);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = colors.primary;
        fillRoundRect(ctx, sx + 1, sy + sh * 0.36, sw - 0.5, 3.6, 1);
      };
      drawSail(px + 13.5, cy + 8, 11, 14);
      drawSail(px + 26.5, cy + 6, 12.5, 16);
      break;
    }

    case 'sun_cleric': {
      const auraGlow = 0.6 + Math.sin(timeMs / 200) * 0.35;
      // White-and-gold draped solar priestess robes (2-frame stride)
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(px + 16.5, cy + 17.5);
      ctx.lineTo(px + 29.5, cy + 17.5);
      ctx.quadraticCurveTo(px + 32.5, cy + 28, px + 33.5, cy + 39 - stride);
      ctx.quadraticCurveTo(px + 23, cy + 41, px + 13, cy + 39);
      ctx.quadraticCurveTo(px + 14, cy + 28, px + 16.5, cy + 17.5);
      ctx.closePath();
      ctx.fill();
      // Realm stole & golden hem
      ctx.fillStyle = colors.primary;
      fillRoundRect(ctx, px + 19.5, cy + 18.5, 7, 18.5, 2.2);
      ctx.fillStyle = '#facc15';
      fillRoundRect(ctx, px + 21.6, cy + 20, 2.8, 11.5, 1);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px + 15, cy + 37.2);
      ctx.quadraticCurveTo(px + 23, cy + 39, px + 31, cy + 37.2);
      ctx.stroke();
      // Sculpted draped hood, clean jawline & golden halo circlet
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(px + 23, cy + 13, 6, Math.PI * 0.85, Math.PI * 2.15);
      ctx.lineTo(px + 28, cy + 18.5);
      ctx.lineTo(px + 18, cy + 18.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(px + 23, cy + 13.5, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(px + 21.7, cy + 13.6, 0.85, 0, Math.PI * 2);
      ctx.arc(px + 24.5, cy + 13.6, 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(px + 23, cy + 6.8, 5.2, 1.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Radiant Sun-Staff
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px + 35, cy + 38);
      ctx.lineTo(px + 35.5, cy + 13);
      ctx.stroke();
      ctx.fillStyle = `rgba(250, 204, 21, ${(auraGlow * 0.55).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px + 35.5, cy + 10, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(px + 35.5, cy + 10, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px + 34.5, cy + 8.8, 1.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sea_serpent': {
      // Animated surf cresting around the emerald-azure sea-dragon
      ctx.fillStyle = 'rgba(224, 242, 254, 0.75)';
      fillRoundRect(ctx, px + 6.5 + stride * 2, cy + 34.5, 33, 3.2, 1.5);
      // Rear & mid sinuous coils
      ctx.fillStyle = colors.dark;
      ctx.beginPath();
      ctx.arc(px + 13.5, cy + 34, 6.5, Math.PI, 0);
      ctx.arc(px + 24.5, cy + 34, 7.5, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0d9488';
      ctx.beginPath();
      ctx.arc(px + 13.5, cy + 34.5, 5.2, Math.PI, 0);
      ctx.arc(px + 24.5, cy + 34.5, 6.2, Math.PI, 0);
      ctx.fill();
      // Sweeping S-curved neck & horned serpent head
      ctx.fillStyle = '#14b8a6';
      ctx.beginPath();
      ctx.moveTo(px + 28, cy + 35);
      ctx.quadraticCurveTo(px + 27.5, cy + 18, px + 33, cy + 12.5);
      ctx.lineTo(px + 42.5, cy + 14.5);
      ctx.quadraticCurveTo(px + 43, cy + 19.5, px + 38, cy + 20);
      ctx.lineTo(px + 35, cy + 19.5);
      ctx.quadraticCurveTo(px + 35.5, cy + 27, px + 35.5, cy + 35);
      ctx.closePath();
      ctx.fill();
      // Finned realm dorsal crest
      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.moveTo(px + 30.5, cy + 14);
      ctx.lineTo(px + 24.5, cy + 15.5);
      ctx.lineTo(px + 28.5, cy + 24.5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px + 11.5, cy + 27.5);
      ctx.lineTo(px + 13.5, cy + 22.5);
      ctx.lineTo(px + 15.5, cy + 27.5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px + 22.5, cy + 26.5);
      ctx.lineTo(px + 24.5, cy + 21.5);
      ctx.lineTo(px + 26.5, cy + 26.5);
      ctx.closePath();
      ctx.fill();
      // Glowing golden eye & sharp fang
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(px + 38, cy + 15.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(px + 38.5, cy + 19.5);
      ctx.lineTo(px + 40, cy + 23);
      ctx.lineTo(px + 41.2, cy + 19.5);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'hero_gryphon': {
      const flap = Math.sin(timeMs / 150) * 4;
      const tailWave = Math.sin(timeMs / 220) * 1.6;
      // --- PERCY: Sky-Gryphon Lord on Sculpted Golden Gryphon with Layered Feathered Wings ---
      // Curved lion tail with golden tuft
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px + 11, cy + 26);
      ctx.quadraticCurveTo(px + 4, cy + 22 + tailWave, px + 6, cy + 31);
      ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(px + 6, cy + 31.5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Far wing (soft sky-shaded silhouette behind rider)
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(px + 25, cy + 19);
      ctx.quadraticCurveTo(px + 34, cy + 4 + flap * 0.7, px + 42, cy + 6 + flap);
      ctx.quadraticCurveTo(px + 36, cy + 16 + flap * 0.4, px + 29, cy + 21);
      ctx.closePath();
      ctx.fill();

      // Muscular golden lion body & tapered legs + eagle talons
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(px + 21, cy + 26.5, 11.5, 5.2, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(px + 20, cy + 29, 9.5, 2.5, 0, 0, Math.PI);
      ctx.fill();

      // Hind & fore legs + golden talons
      ctx.fillStyle = '#b45309';
      fillRoundRect(ctx, px + 11.5, cy + 29.5, 3.8, 7.5, 1.4);
      ctx.fillStyle = '#d97706';
      fillRoundRect(ctx, px + 26.5, cy + 29, 3.8, 7.5, 1.4);
      ctx.fillStyle = '#facc15';
      fillRoundRect(ctx, px + 10.5, cy + 36, 5.5, 2.3, 0.9);
      fillRoundRect(ctx, px + 26, cy + 35.5, 5.5, 2.3, 0.9);

      // Snow-white feathered eagle breast, curved neck & hooked golden beak
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(px + 31, cy + 22, 5.8, 7.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px + 34.5, cy + 16.5, 4.4, 0, Math.PI * 2);
      ctx.fill();
      // Eagle crest feathers
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(px + 32, cy + 13.2);
      ctx.lineTo(px + 28.5, cy + 10.8);
      ctx.lineTo(px + 33.5, cy + 12.6);
      ctx.closePath();
      ctx.fill();
      // Hooked golden eagle beak & fierce eye
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(px + 37.5, cy + 15.2);
      ctx.quadraticCurveTo(px + 43.5, cy + 16, px + 42.5, cy + 20.5);
      ctx.quadraticCurveTo(px + 40.5, cy + 18.8, px + 37.5, cy + 18.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(px + 35.8, cy + 16, 1.1, 0, Math.PI * 2);
      ctx.fill();

      // Percy's sky-captain scarf, sculpted sky-blue & gold armor, honey-blonde ponytail
      drawFlowingCape(ctx, px + 18, cy + 13.5, -10, 6.5, tailWave, '#0ea5e9', '#0369a1', '#e0f2fe');
      ctx.fillStyle = '#0284c7';
      fillRoundRect(ctx, px + 17, cy + 13, 9.5, 10, 3);
      ctx.fillStyle = '#38bdf8';
      fillRoundRect(ctx, px + 18, cy + 13.5, 6, 5.5, 2);
      ctx.fillStyle = '#facc15';
      fillRoundRect(ctx, px + 17.5, cy + 19.5, 8.5, 1.8, 0.7);

      // Percy's rounded head, warm dirty-blonde/honey-brown ponytail & winged headband
      ctx.fillStyle = '#c28b42';
      ctx.beginPath();
      ctx.moveTo(px + 18.5, cy + 8);
      ctx.quadraticCurveTo(px + 12.5, cy + 7 + tailWave * 0.5, px + 11.5, cy + 12.5);
      ctx.quadraticCurveTo(px + 16, cy + 12, px + 19, cy + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(px + 22, cy + 9.8, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(px + 23.8, cy + 9.8, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c28b42';
      ctx.beginPath();
      ctx.arc(px + 21.5, cy + 8.4, 3.9, Math.PI * 0.85, Math.PI * 2.05);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px + 21.8, cy + 8.8, 3.6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      // Majestic foreground layered feathered wing (white + sky-blue + golden tips)
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(px + 19, cy + 23);
      ctx.quadraticCurveTo(px + 6, cy + 12 + flap, px + 3, cy + 4 + flap);
      ctx.quadraticCurveTo(px + 14, cy + 6 + flap * 0.7, px + 26, cy + 19);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(px + 17, cy + 20);
      ctx.quadraticCurveTo(px + 9, cy + 13 + flap * 0.85, px + 6.5, cy + 7.5 + flap);
      ctx.quadraticCurveTo(px + 14, cy + 10 + flap * 0.6, px + 23, cy + 18.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(px + 7.5, cy + 8.5 + flap);
      ctx.lineTo(px + 3, cy + 4 + flap);
      ctx.lineTo(px + 10, cy + 6.5 + flap * 0.85);
      ctx.closePath();
      ctx.fill();

      // Gleaming tapered Sky-Halberd raised diagonally
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px + 22, cy + 20);
      ctx.lineTo(px + 40, cy + 4);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(px + 37, cy + 3);
      ctx.lineTo(px + 43.5, cy + 1.5);
      ctx.lineTo(px + 41, cy + 8);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'hero_stormmage': {
      const orbPulse = 0.7 + Math.sin(timeMs / 180) * 0.3;
      const hover = Math.sin(timeMs / 240) * 2.2;
      const robeWave = Math.sin(timeMs / 210) * 1.5;
      if (unit.heroId === 'mona') {
        // --- MONA: Sun-Arcane Archmage with Draped Violet-Gold Robes & Radiant Sun-Staff ---
        const my = cy + hover;
        // Flowing royal-violet outer mantle
        drawFlowingCape(ctx, px + 18, my + 16, -10, 19, robeWave, '#4338ca', '#1e1b4b', '#facc15');

        // Graceful flared archmage gown
        ctx.fillStyle = '#312e81';
        ctx.beginPath();
        ctx.moveTo(px + 16.5, my + 17);
        ctx.lineTo(px + 29.5, my + 17);
        ctx.quadraticCurveTo(px + 33, my + 28, px + 34.5, my + 39);
        ctx.quadraticCurveTo(px + 23, my + 41.5, px + 11.5, my + 39);
        ctx.quadraticCurveTo(px + 13.5, my + 28, px + 16.5, my + 17);
        ctx.closePath();
        ctx.fill();

        // Highlighted center tunic & gold arcane stole
        ctx.fillStyle = '#4f46e5';
        fillRoundRect(ctx, px + 18.5, my + 18, 9, 19, 3);
        ctx.fillStyle = '#facc15';
        fillRoundRect(ctx, px + 21.3, my + 19, 3.4, 14, 1.2);
        // Gold hem filigree
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(px + 13, my + 37.5);
        ctx.quadraticCurveTo(px + 23, my + 40, px + 33, my + 37.5);
        ctx.stroke();

        // Mona's flowing rich brown hair (side locks framing her shoulders — clean chin & golden collar!)
        ctx.fillStyle = '#5c3317';
        // Left & right flowing hair locks behind shoulders
        ctx.beginPath();
        ctx.moveTo(px + 17.5, my + 8.5);
        ctx.quadraticCurveTo(px + 14.2, my + 14, px + 15.2, my + 20.5);
        ctx.quadraticCurveTo(px + 18.2, my + 19.5, px + 19.2, my + 14);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(px + 28.5, my + 8.5);
        ctx.quadraticCurveTo(px + 31.8, my + 14, px + 30.8, my + 20.5);
        ctx.quadraticCurveTo(px + 27.8, my + 19.5, px + 26.8, my + 14);
        ctx.closePath();
        ctx.fill();
        // Rounded shoulder mantle & crisp golden collar under chin
        ctx.fillStyle = '#6366f1';
        fillRoundRect(ctx, px + 15, my + 16.5, 16, 4.2, 2);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(px + 19.5, my + 16.5);
        ctx.lineTo(px + 23, my + 19.5);
        ctx.lineTo(px + 26.5, my + 16.5);
        ctx.closePath();
        ctx.fill();
        // Clean neck & rounded face
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(px + 21.5, my + 15, 3, 2.2);
        ctx.beginPath();
        ctx.arc(px + 23, my + 12, 4.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(px + 21.6, my + 12.1, 0.9, 0, Math.PI * 2);
        ctx.arc(px + 24.6, my + 12.1, 0.9, 0, Math.PI * 2);
        ctx.fill();
        // Rich brown hair crown + parted bangs
        ctx.fillStyle = '#5c3317';
        ctx.beginPath();
        ctx.arc(px + 23, my + 10.2, 4.6, Math.PI * 0.92, Math.PI * 2.08);
        ctx.fill();
        // Golden crescent circlet + sapphire jewel
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px + 23, my + 9.2, 4.1, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(px + 23, my + 5.6, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Ornate Golden Sun-Staff + glowing solar orb + orbiting arcane rune
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(px + 35.5, my + 38);
        ctx.lineTo(px + 36.5, my + 12);
        ctx.stroke();
        ctx.fillStyle = `rgba(250, 204, 21, ${(orbPulse * 0.55).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px + 36.5, my + 9, 8.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px + 36.5, my + 9, 4.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px + 35.5, my + 7.8, 1.4, 0, Math.PI * 2);
        ctx.fill();
        // Orbiting cyan arcane mote
        const rx = px + 36.5 + Math.cos(timeMs / 260) * 7.5;
        const ry = my + 9 + Math.sin(timeMs / 260) * 4;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(rx, ry, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // --- ADMIRAL VESPERA: Storm-Fleet Sorceress with Sea-Crown & Lightning Trident-Staff ---
        const vy = cy + hover;
        drawFlowingCape(ctx, px + 18, vy + 16, -11, 20, robeWave, '#581c87', '#1e1b4b', '#e2e8f0');

        // Sculpted midnight-indigo & crimson-trimmed naval-mage coat
        ctx.fillStyle = '#3b0764';
        ctx.beginPath();
        ctx.moveTo(px + 16.5, vy + 17);
        ctx.lineTo(px + 29.5, vy + 17);
        ctx.quadraticCurveTo(px + 33.5, vy + 28, px + 35, vy + 39);
        ctx.quadraticCurveTo(px + 23, vy + 41.2, px + 11, vy + 39);
        ctx.quadraticCurveTo(px + 13, vy + 28, px + 16.5, vy + 17);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#7e22ce';
        fillRoundRect(ctx, px + 18.5, vy + 18, 9, 18.5, 3);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px + 13, vy + 37.5);
        ctx.quadraticCurveTo(px + 23, vy + 39.8, px + 33, vy + 37.5);
        ctx.stroke();

        // Vespera's dark flowing side-locks, clean pale jawline, glowing violet eyes & silver sea-crown
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.moveTo(px + 17.5, vy + 8.5);
        ctx.quadraticCurveTo(px + 14.2, vy + 14, px + 15.2, vy + 20.5);
        ctx.quadraticCurveTo(px + 18.2, vy + 19.5, px + 19.2, vy + 14);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(px + 28.5, vy + 8.5);
        ctx.quadraticCurveTo(px + 31.8, vy + 14, px + 30.8, vy + 20.5);
        ctx.quadraticCurveTo(px + 27.8, vy + 19.5, px + 26.8, vy + 14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.moveTo(px + 19.5, vy + 16.5);
        ctx.lineTo(px + 23, vy + 19.5);
        ctx.lineTo(px + 26.5, vy + 16.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(px + 21.5, vy + 15, 3, 2.2);
        ctx.beginPath();
        ctx.arc(px + 23, vy + 12, 4.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(px + 21.5, vy + 12.1, 1, 0, Math.PI * 2);
        ctx.arc(px + 24.7, vy + 12.1, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(px + 23, vy + 10.2, 4.6, Math.PI * 0.92, Math.PI * 2.08);
        ctx.fill();
        // Ornate silver-gold spiked sea-crown
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(px + 18, vy + 8);
        ctx.lineTo(px + 19, vy + 4);
        ctx.lineTo(px + 21, vy + 6.5);
        ctx.lineTo(px + 23, vy + 3);
        ctx.lineTo(px + 25, vy + 6.5);
        ctx.lineTo(px + 27, vy + 4);
        ctx.lineTo(px + 28, vy + 8);
        ctx.closePath();
        ctx.fill();

        // Silver Lightning Trident-Staff + crackling violet storm orb
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(px + 35, vy + 38);
        ctx.lineTo(px + 36, vy + 11);
        ctx.stroke();
        // Triple trident prongs
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px + 32.5, vy + 6);
        ctx.quadraticCurveTo(px + 32.5, vy + 11, px + 36, vy + 11);
        ctx.quadraticCurveTo(px + 39.5, vy + 11, px + 39.5, vy + 6);
        ctx.moveTo(px + 36, vy + 4.5);
        ctx.lineTo(px + 36, vy + 11);
        ctx.stroke();
        ctx.fillStyle = `rgba(192, 132, 252, ${(orbPulse * 0.55).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px + 36, vy + 8, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0abfc';
        ctx.beginPath();
        ctx.arc(px + 36, vy + 8, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }

  if (scratch) {
    scratch.rawCtx.restore();
    ctx = outCtx;

    const dstSize = TILE_SIZE + pad * 2;
    const bufSize = dstSize * scratch.scale;

    // R1-2: Optional soft directional shading
    if (polish.directionalShading) {
      applyDirectionalShadingPass(scratch.rawCtx, bufSize, unit.owner === 'solaria');
    }

    // R2-1: Crisp 2-Tone Cel-Band Lighting (sharp sunlit upper band + lower-third AO depth)
    if (polish.celBandLighting) {
      applyCelBandLightingPass(scratch.rawCtx, bufSize, unit.owner === 'solaria');
    }

    // R2-4: Periodic diagonal steel specular sweep & breathing arcane shimmer
    if (polish.specularSweep && !hideBadges) {
      applySpecularSweepPass(scratch.rawCtx, bufSize, unit, timeMs);
    }

    // R3-3: Subtle terrain bounce-light on lower 15% of sprite
    if (polish.terrainBounce) {
      const tileTerrain = game?.tiles[unit.y]?.[unit.x]?.terrain;
      applyTerrainBouncePass(scratch.rawCtx, bufSize, tileTerrain);
    }

    // Pass 6: Crisp Pixel-Snap Hybrid (active on map if pixelSnap=true, or in close-up cutscenes/icons via cutscenePixelSnap)
    const usePixelSnap = polish.pixelSnap || (hideBadges && polish.cutscenePixelSnap);
    if (usePixelSnap) {
      applyPixelSnapQuantize(scratch.rawCtx, bufSize);
    }

    // Build silhouette ink contour (Pass 1 upgrades to richer faction Sel-Out ink)
    const tctx = scratch.tintCtx;
    tctx.globalCompositeOperation = 'source-over';
    tctx.clearRect(0, 0, bufSize, bufSize);
    tctx.drawImage(scratch.rawCanvas, 0, 0);
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle =
      heroPowerBlazing && !hideBadges
        ? unit.owner === 'solaria'
          ? '#fef08a'
          : '#f87171'
        : polish.selOutRim
          ? unit.owner === 'solaria'
            ? '#0c1b44'
            : '#2d0a12'
          : unit.owner === 'solaria'
            ? '#0b1224'
            : '#1e0a0f';
    tctx.fillRect(0, 0, bufSize, bufSize);
    tctx.globalCompositeOperation = 'source-over';

    const dx = usePixelSnap ? Math.round(px - pad) : px - pad;
    const dy = usePixelSnap ? Math.round(cy - pad) : cy - pad;
    ctx.save();
    ctx.imageSmoothingEnabled = !usePixelSnap;
    if (!usePixelSnap) {
      ctx.imageSmoothingQuality = 'high';
    }
    if (heroPowerBlazing && !hideBadges) {
      ctx.shadowColor = unit.owner === 'solaria' ? '#fde047' : '#ef4444';
      ctx.shadowBlur = 10;
    }

    // Stepped breathing squash on land units when Pass 5 is active
    const breathSquash =
      polish.steppedIdle && !unit.acted && !isAir && !isNaval && steppedTick === 2;
    if (breathSquash) {
      const footY = dy + dstSize - 6;
      ctx.translate(0, footY);
      ctx.scale(1, 0.965);
      ctx.translate(0, -footY);
    }

    const prevAlpha = ctx.globalAlpha;
    // R1-4 (Back Layer): Draw back-orbit Hero regalia (e.g. Mona's rear arcane mote) BEFORE the sprite!
    if (polish.heroRegalia) {
      drawHeroRegaliaBehind(ctx, unit, px, cy, timeMs);
    }
    if (polish.selOutRim) {
      // Pass 1: Crisp 8-direction faction-tinted Sel-Out contour + sunlit upper-left rim-light
      const o = usePixelSnap ? 1 : 0.95;
      ctx.globalAlpha = prevAlpha * (heroPowerBlazing ? 0.96 : 0.92);
      ctx.drawImage(scratch.tintCanvas, dx - o, dy, dstSize, dstSize);
      ctx.drawImage(scratch.tintCanvas, dx + o, dy, dstSize, dstSize);
      ctx.drawImage(scratch.tintCanvas, dx, dy - o, dstSize, dstSize);
      ctx.drawImage(scratch.tintCanvas, dx, dy + o, dstSize, dstSize);
      ctx.drawImage(scratch.tintCanvas, dx - o * 0.7, dy - o * 0.7, dstSize, dstSize);
      ctx.drawImage(scratch.tintCanvas, dx + o * 0.7, dy - o * 0.7, dstSize, dstSize);
      ctx.drawImage(scratch.tintCanvas, dx - o * 0.7, dy + o * 0.7, dstSize, dstSize);
      ctx.drawImage(scratch.tintCanvas, dx + o * 0.7, dy + o * 0.7, dstSize, dstSize);

      // Crisp 1px top-left warm sunlit rim highlight
      tctx.globalCompositeOperation = 'source-in';
      tctx.fillStyle = unit.owner === 'solaria' ? '#fef9c3' : '#fed7aa';
      tctx.fillRect(0, 0, bufSize, bufSize);
      tctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = prevAlpha * 0.36;
      ctx.drawImage(scratch.tintCanvas, dx - 0.65, dy - 0.65, dstSize, dstSize);
    } else {
      // Baseline v7.5 soft anti-aliased silhouette contour (0.75px offset at 68% ink opacity)
      ctx.globalAlpha = prevAlpha * (heroPowerBlazing ? 0.92 : 0.68);
      ctx.drawImage(scratch.tintCanvas, dx - 0.75, dy, dstSize, dstSize);
      ctx.drawImage(scratch.tintCanvas, dx + 0.75, dy, dstSize, dstSize);
      ctx.drawImage(scratch.tintCanvas, dx, dy - 0.75, dstSize, dstSize);
      ctx.drawImage(scratch.tintCanvas, dx, dy + 0.75, dstSize, dstSize);
    }

    ctx.globalAlpha = prevAlpha;
    // R3-2: Chiseled inner bevel contour (0.5px sunlit top-left rim + 0.5px lower-right edge tuck)
    if (polish.chiseledBevel) {
      ctx.globalAlpha = prevAlpha * 0.28;
      ctx.drawImage(scratch.tintCanvas, dx + 0.5, dy + 0.5, dstSize, dstSize);
      ctx.globalAlpha = prevAlpha;
    }
    // Composite unit sprite on top (with optional R3-1 subtle faction contrast & saturation pop)
    if (polish.colorGradePop) {
      ctx.save();
      ctx.filter = 'contrast(1.07) saturate(1.13)';
      ctx.drawImage(scratch.rawCanvas, dx, dy, dstSize, dstSize);
      ctx.restore();
    } else {
      ctx.drawImage(scratch.rawCanvas, dx, dy, dstSize, dstSize);
    }

    // R2-2: Fluttering Faction Pennants & War-Banners (drawn behind/beside sprite crest)
    if (polish.factionPennants && !hideBadges) {
      drawFactionPennant(ctx, unit, px, cy, timeMs);
    }

    // R1-4: Signature Hero Regalia & Class Accents
    if (polish.heroRegalia) {
      drawHeroRegaliaAccents(ctx, unit, px, cy, timeMs);
    }
    ctx.restore();
  } else {
    ctx.restore();
  }

  if (!hideBadges) {
    // Tiered Aura & Sisterhood Bond visual indicators on every buffed unit
    const auraCount = game ? getCoveringHeroes(game, unit.owner, unit).length : 0;

    // Shimmering ground halo under units standing in a 2-Sister Bond, Crown of Four, or Active Hero Power
    const powerCharged = Boolean(game?.players[unit.owner].heroPowerActive && !unit.acted);
    if ((auraCount >= 2 || powerCharged) && !unit.heroId) {
      const hue = (timeMs / 18) % 360;
      ctx.strokeStyle =
        auraCount >= 3
          ? `hsl(${hue}, 95%, 65%)`
          : powerCharged
            ? unit.owner === 'solaria'
              ? '#fde047'
              : '#f87171'
            : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(px + 24, py + 40, 16, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (unit.heroId) {
      // Hero badge: ★ solo, ✦ 2x Bond/Resonance, ♛ Crown of Four
      ctx.fillStyle = auraCount >= 2 ? '#1e3a8a' : '#0f172a';
      ctx.fillRect(px + 2, py + 2, 14, 12);
      ctx.strokeStyle = auraCount >= 3 ? '#ffffff' : auraCount === 2 ? '#38bdf8' : '#facc15';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 2.5, py + 2.5, 13, 11);
      ctx.fillStyle = auraCount >= 3 ? '#ffffff' : '#fde047';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(auraCount >= 3 ? '♛' : auraCount === 2 ? '✦' : '★', px + 9, py + 11.5);
    } else if (auraCount > 0) {
      // Non-hero ally badge: ★ (1 aura), ✦ (2-Sister Bond), ♛ (Crown of Four)
      ctx.fillStyle = auraCount >= 2 ? '#0c4a6e' : '#0f172a';
      ctx.fillRect(px + 2, py + 2, 13, 12);
      ctx.strokeStyle = auraCount >= 3 ? '#fde047' : auraCount === 2 ? '#38bdf8' : '#facc15';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 2.5, py + 2.5, 12, 11);
      ctx.fillStyle = auraCount >= 3 ? '#ffffff' : auraCount === 2 ? '#7dd3fc' : '#facc15';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(auraCount >= 3 ? '♛' : auraCount === 2 ? '✦' : '★', px + 8.5, py + 11.5);
    }

    // Tandem Ride-Along dual-Sister badge (top-right, radiant violet-gold) or Veteran badge
    if (unit.tandemPartnerHeroId) {
      ctx.fillStyle = '#581c87';
      ctx.fillRect(px + TILE_SIZE - 20, py + 2, 18, 12);
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + TILE_SIZE - 19.5, py + 2.5, 17, 11);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✦2', px + TILE_SIZE - 11, py + 11);
    } else if (unit.veteran) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + TILE_SIZE - 14, py + 2, 12, 12);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + TILE_SIZE - 13.5, py + 2.5, 11, 11);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('★', px + TILE_SIZE - 8, py + 11);
    }

    // Cargo pip indicator for loaded transports (bottom-left)
    if (unit.cargo && unit.cargo.length > 0) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 2, py + TILE_SIZE - 15, 16, 13);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`+${unit.cargo.length}`, px + 10, py + TILE_SIZE - 5);
    }

    // Displayed HP badge (bottom-right; R3-5 upgrades to a crisp beveled micro-plaque)
    const hpDisp = displayedHp(unit.hp);
    if (polish.beveledBadges) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fillRect(px + TILE_SIZE - 17, py + TILE_SIZE - 14, 16, 13);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + TILE_SIZE - 18, py + TILE_SIZE - 15, 16, 13);
      ctx.strokeStyle =
        hpDisp <= 3 ? '#f87171' : hpDisp <= 6 ? '#facc15' : 'rgba(203, 213, 225, 0.65)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + TILE_SIZE - 17.5, py + TILE_SIZE - 14.5, 15, 12);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + TILE_SIZE - 18, py + TILE_SIZE - 15, 16, 13);
    }
    ctx.fillStyle = hpDisp <= 3 ? '#f87171' : hpDisp <= 6 ? '#facc15' : '#f8fafc';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(hpDisp), px + TILE_SIZE - 10, py + TILE_SIZE - 5);
  }

  ctx.restore();
}

/** Render a standalone 48x48 pixel-art unit or Hero sprite icon (used by RecruitModal & CombatCutsceneOverlay). */
export function renderUnitSpriteIcon(
  ctx: CanvasRenderingContext2D,
  type: UnitTypeId,
  owner: RealmId,
  heroId?: HeroId
): void {
  ctx.clearRect(0, 0, TILE_SIZE, TILE_SIZE);
  ctx.imageSmoothingEnabled = false;
  const dummyUnit: Unit = {
    id: 'preview',
    type,
    owner,
    heroId,
    x: 0,
    y: 0,
    hp: 100,
    acted: false,
  };
  drawUnit(ctx, null, dummyUnit, 0, 1, 0, 0, true);
}



function drawTargetReticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeMs: number
): void {
  const a11y = getAccessibilitySettings();
  const px = x * TILE_SIZE;
  const py = y * TILE_SIZE;
  const pulse = a11y.reducedMotion ? 0.32 : 0.28 + Math.sin(timeMs / 180) * 0.12;
  ctx.fillStyle = a11y.colorblindSafe
    ? `rgba(249, 115, 22, ${pulse + 0.04})`
    : `rgba(239, 68, 68, ${pulse})`;
  ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
  ctx.strokeStyle = a11y.colorblindSafe
    ? '#fb923c'
    : a11y.highContrast
      ? '#fef08a'
      : '#ef4444';
  ctx.lineWidth = a11y.highContrast ? 4 : 3;
  ctx.strokeRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
  if (a11y.colorblindSafe) {
    // Corner crosshair ticks so attack targets never rely solely on color
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    const midX = px + TILE_SIZE / 2;
    const midY = py + TILE_SIZE / 2;
    ctx.beginPath();
    ctx.moveTo(midX, py + 3); ctx.lineTo(midX, py + 10);
    ctx.moveTo(midX, py + TILE_SIZE - 10); ctx.lineTo(midX, py + TILE_SIZE - 3);
    ctx.moveTo(px + 3, midY); ctx.lineTo(px + 10, midY);
    ctx.moveTo(px + TILE_SIZE - 10, midY); ctx.lineTo(px + TILE_SIZE - 3, midY);
    ctx.stroke();
  }
}

function drawGaleSwoopIndicator(
  ctx: CanvasRenderingContext2D,
  fromCoord: Coord,
  primary: Coord,
  secondary: Coord,
  timeMs: number
): void {
  const sx = secondary.x * TILE_SIZE;
  const sy = secondary.y * TILE_SIZE;
  const pulse = 0.3 + Math.sin(timeMs / 160) * 0.14;

  ctx.save();
  // Sky-cyan secondary target reticle on the enemy directly behind
  ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
  ctx.fillRect(sx + 2, sy + 2, TILE_SIZE - 4, TILE_SIZE - 4);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.strokeRect(sx + 3, sy + 3, TILE_SIZE - 6, TILE_SIZE - 6);

  // Piercing wind-line from primary -> secondary so the 2-target line-up is unmistakable
  const pCx = primary.x * TILE_SIZE + TILE_SIZE / 2;
  const pCy = primary.y * TILE_SIZE + TILE_SIZE / 2;
  const sCx = sx + TILE_SIZE / 2;
  const sCy = sy + TILE_SIZE / 2;
  const dx = secondary.x - fromCoord.x;
  const dy = secondary.y - fromCoord.y;
  const angle = Math.atan2(dy, dx);

  ctx.strokeStyle = 'rgba(186, 230, 253, 0.92)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.setLineDash([6, 4]);
  ctx.lineDashOffset = -(timeMs / 35) % 20;
  ctx.beginPath();
  ctx.moveTo(pCx, pCy);
  ctx.lineTo(sCx, sCy);
  ctx.stroke();
  ctx.setLineDash([]);

  // Arrowhead pointing into secondary tile
  const headLen = 9;
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.moveTo(sCx, sCy);
  ctx.lineTo(
    sCx - headLen * Math.cos(angle - Math.PI / 6),
    sCy - headLen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    sCx - headLen * Math.cos(angle + Math.PI / 6),
    sCy - headLen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();

  // Compact "✦2×" badge in top-right corner of secondary tile
  ctx.fillStyle = 'rgba(2, 132, 199, 0.92)';
  ctx.fillRect(sx + TILE_SIZE - 23, sy + 2, 21, 12);
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1;
  ctx.strokeRect(sx + TILE_SIZE - 23, sy + 2, 21, 12);
  ctx.fillStyle = '#f0f9ff';
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦2×', sx + TILE_SIZE - 12.5, sy + 8.5);
  ctx.restore();
}

function drawPathArrow(ctx: CanvasRenderingContext2D, path: Coord[]): void {
  ctx.save();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  path.forEach((p, idx) => {
    const cx = p.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = p.y * TILE_SIZE + TILE_SIZE / 2;
    if (idx === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  });
  ctx.stroke();

  const end = path[path.length - 1];
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(end.x * TILE_SIZE + TILE_SIZE / 2, end.y * TILE_SIZE + TILE_SIZE / 2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}



function computeUnitLungeOffset(
  unit: Unit,
  clash: CombatClash | null,
  timeMs: number
): { dx: number; dy: number } {
  if (!clash) return { dx: 0, dy: 0 };
  const age = timeMs - clash.createdAt;
  if (age < 0 || age > clash.durationMs) return { dx: 0, dy: 0 };

  // Phase 1: Attacker melee lunge (0..380ms)
  if (unit.id === clash.attackerId && clash.attackerType !== 'ballista' && age <= 380) {
    const t = age / 380;
    const thrust = Math.sin(t * Math.PI) * 16;
    const dirX = Math.sign(clash.defenderCoord.x - clash.attackerCoord.x);
    const dirY = Math.sign(clash.defenderCoord.y - clash.attackerCoord.y);
    return { dx: dirX * thrust, dy: dirY * thrust };
  }

  // Phase 2: Defender counterattack lunge (500..880ms, ONLY when counterattack occurred)
  if (
    clash.hasCounter &&
    unit.id === clash.defenderId &&
    age >= 500 &&
    age <= 880
  ) {
    const t = (age - 500) / 380;
    const thrust = Math.sin(t * Math.PI) * 16;
    const dirX = Math.sign(clash.attackerCoord.x - clash.defenderCoord.x);
    const dirY = Math.sign(clash.attackerCoord.y - clash.defenderCoord.y);
    return { dx: dirX * thrust, dy: dirY * thrust };
  }

  return { dx: 0, dy: 0 };
}

function drawCombatClashFx(
  ctx: CanvasRenderingContext2D,
  clash: CombatClash,
  timeMs: number
): void {
  const age = timeMs - clash.createdAt;
  if (age < 0 || age > clash.durationMs) return;

  const ax = clash.attackerCoord.x * TILE_SIZE + TILE_SIZE / 2;
  const ay = clash.attackerCoord.y * TILE_SIZE + TILE_SIZE / 2;
  const dx = clash.defenderCoord.x * TILE_SIZE + TILE_SIZE / 2;
  const dy = clash.defenderCoord.y * TILE_SIZE + TILE_SIZE / 2;

  // Ranged projectile for Ballista, Trebuchet, Galleon, Battle Mage, Dragon, Storm-Archmage
  const isRangedFx =
    clash.attackerType === 'ballista' ||
    clash.attackerType === 'trebuchet' ||
    clash.attackerType === 'galleon' ||
    clash.attackerType === 'battle_mage' ||
    clash.attackerType === 'hero_stormmage' ||
    clash.attackerType === 'dragon';
  if (isRangedFx && age <= 190) {
    const p = age / 190;
    const bx = ax + (dx - ax) * p;
    const by = ay + (dy - ay) * p;
    ctx.save();
    if (clash.attackerType === 'battle_mage' || clash.attackerType === 'hero_stormmage') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (clash.attackerType === 'dragon') {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.65)';
      ctx.beginPath();
      ctx.arc(bx, by, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (clash.attackerType === 'trebuchet' || clash.attackerType === 'galleon') {
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx - (dx - ax) * 0.14, by - (dy - ay) * 0.14);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 1 Impact Slash Burst on Defender (110..440ms)
  if (age >= 110 && age <= 440) {
    drawImpactBurst(ctx, dx, dy, (age - 110) / 330, '#facc15', '#ffffff');
  }

  // Phase 2 Counterattack Slash Burst on Attacker (600..940ms, ONLY if counter occurred)
  if (clash.hasCounter && age >= 600 && age <= 940) {
    drawImpactBurst(ctx, ax, ay, (age - 600) / 340, '#f97316', '#fef08a');
  }
}

function drawImpactBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  progress: number,
  ringColor: string,
  slashColor: string
): void {
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - progress);

  // Expanding shockwave ring
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 6 + progress * 20, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp diagonal clash X
  const len = 10 + Math.sin(progress * Math.PI) * 8;
  ctx.strokeStyle = slashColor;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - len, cy - len);
  ctx.lineTo(cx + len, cy + len);
  ctx.moveTo(cx + len, cy - len);
  ctx.lineTo(cx - len, cy + len);
  ctx.stroke();

  ctx.restore();
}
