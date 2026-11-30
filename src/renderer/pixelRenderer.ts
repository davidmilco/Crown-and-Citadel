import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import { displayedHp, getAttackableEnemyGates, getAttackableEnemyUnits } from '@/engine/combat';
import {
  getCommandAuraCoverage,
  getCoveringHeroes,
} from '@/engine/heroes';
import { BASE_DAMAGE } from '@/data/units';
import {
  computeDangerZone,
  computeUnitThreatZones,
  getLoadableTransports,
  getMergeableAllies,
  getUnloadableTiles,
  reconstructPath,
  type ReachableMap,
} from '@/engine/pathfinding';
import type { MapId } from '@/data/maps';
import type { Coord, GameState, HeroId, RealmId, Tile, Unit, UnitTypeId } from '@/engine/types';
import { getBiomeForMap, type BiomePalette } from '@/renderer/biomes';
import type { Camera } from '@/renderer/camera';
import { updateAndRenderBiomeAtmosphere, updateAndRenderParticles } from '@/renderer/particles';
import type { CombatClash, FloatingFx } from '@/store/gameStore';

export const TILE_SIZE = 48;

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
  reachable: ReachableMap | null;
  pendingMoveTo: Coord | null;
  unloadCargoId: string | null;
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
    reachable,
    pendingMoveTo,
    unloadCargoId,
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

  // Brief micro screen-shake on combat impact
  let shakeX = 0;
  let shakeY = 0;
  if (activeClash) {
    const age = timeMs - activeClash.createdAt;
    const hit1 = age >= 120 && age <= 280;
    const hit2 = activeClash.hasCounter && age >= 600 && age <= 760;
    if (hit1 || hit2) {
      shakeX = Math.round(Math.sin(timeMs * 0.9) * 3);
      shakeY = Math.round(Math.cos(timeMs * 1.1) * 2.5);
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

  // 2. Subtle Pixel Grid Lines
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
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

  // 3b. Enemy Danger Zone Overlay (all tiles threatened by the opposing realm)
  if (showDangerZone) {
    const enemyRealm: RealmId = game.activeRealm === 'solaria' ? 'ironhold' : 'solaria';
    const dangerSet = computeDangerZone(game, enemyRealm);
    const pulse = 0.22 + Math.sin(timeMs / 280) * 0.06;
    ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
    for (const key of dangerSet) {
      const [xs, ys] = key.split(',');
      const tx = Number(xs);
      const ty = Number(ys);
      ctx.fillRect(tx * TILE_SIZE + 1, ty * TILE_SIZE + 1, TILE_SIZE - 2, TILE_SIZE - 2);
    }
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.78)';
    ctx.lineWidth = 2;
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
      ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
      ctx.fillRect(d.x * TILE_SIZE + 2, d.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(d.x * TILE_SIZE + 3, d.y * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);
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

    // Highlight direct targets already in range
    const directEnemies = getAttackableEnemyUnits(game, selectedUnit, selectedUnit);
    for (const e of directEnemies) {
      drawTargetReticle(ctx, e.x, e.y, timeMs);
    }
    const directGates = getAttackableEnemyGates(game, selectedUnit, selectedUnit);
    for (const g of directGates) {
      drawTargetReticle(ctx, g.x, g.y, timeMs);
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
    }
    const gates = getAttackableEnemyGates(game, selectedUnit, pendingMoveTo);
    for (const g of gates) {
      drawTargetReticle(ctx, g.x, g.y, timeMs);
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

  // 6d. Combat Projectiles, Impact Slash Bursts & 60fps Pixel Particles
  if (activeClash) {
    drawCombatClashFx(ctx, activeClash, timeMs);
  }
  updateAndRenderParticles(ctx, dtSec);

  // 7. Hover Cursor
  if (hoveredTile) {
    const px = hoveredTile.x * TILE_SIZE;
    const py = hoveredTile.y * TILE_SIZE;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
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

  // Base ground
  ctx.fillStyle = biome.plainsBase;
  ctx.fillRect(px, py, S, S);

  switch (tile.terrain) {
    case 'plains': {
      ctx.fillStyle = biome.plainsMid;
      ctx.fillRect(px + 6, py + 8, 4, 4);
      ctx.fillRect(px + 30, py + 22, 4, 4);
      ctx.fillRect(px + 16, py + 36, 4, 4);
      ctx.fillStyle = biome.plainsLight;
      ctx.fillRect(px + 34, py + 10, 3, 3);
      // Subtle scattered wildflowers / frost / embers on deterministic tiles
      if ((tile.x * 7 + tile.y * 13) % 5 === 0) {
        ctx.fillStyle = biome.flowerA;
        ctx.fillRect(px + 12, py + 22, 2, 2);
        ctx.fillStyle = biome.flowerB;
        ctx.fillRect(px + 36, py + 34, 2, 2);
      }
      break;
    }

    case 'woods': {
      ctx.fillStyle = biome.woodsBg;
      ctx.fillRect(px, py, S, S);
      // Layered pixel pine trees tinted to the theater biome
      drawTree(ctx, px + 14, py + 24, biome);
      drawTree(ctx, px + 34, py + 20, biome);
      drawTree(ctx, px + 24, py + 34, biome);
      break;
    }

    case 'mountain': {
      ctx.fillStyle = biome.mountainBg;
      ctx.fillRect(px, py, S, S);
      // Jagged pixel peak
      ctx.fillStyle = biome.mountainRock;
      ctx.beginPath();
      ctx.moveTo(px + 4, py + S - 4);
      ctx.lineTo(px + S / 2, py + 6);
      ctx.lineTo(px + S - 4, py + S - 4);
      ctx.closePath();
      ctx.fill();
      // Peak cap (snow / ember / obsidian glow)
      ctx.fillStyle = biome.mountainCap;
      ctx.beginPath();
      ctx.moveTo(px + S / 2 - 7, py + 18);
      ctx.lineTo(px + S / 2, py + 6);
      ctx.lineTo(px + S / 2 + 7, py + 18);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'road': {
      // Auto-tiled cobblestone road connecting smoothly to neighboring roads, bridges, gates & buildings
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

      const drawRoadRect = (rx: number, ry: number, rw: number, rh: number) => {
        ctx.fillStyle = biome.roadEdge;
        ctx.fillRect(rx - 2, ry - 2, rw + 4, rh + 4);
        ctx.fillStyle = biome.roadBase;
        ctx.fillRect(rx, ry, rw, rh);
      };
      // Center hub
      drawRoadRect(px + 12, py + 12, 24, 24);
      if (connN) drawRoadRect(px + 12, py, 24, 16);
      if (connS) drawRoadRect(px + 12, py + 32, 24, 16);
      if (connW) drawRoadRect(px, py + 12, 16, 24);
      if (connE) drawRoadRect(px + 32, py + 12, 16, 24);
      // Re-fill inner road surface cleanly so seams vanish
      ctx.fillStyle = biome.roadBase;
      ctx.fillRect(px + 12, py + 12, 24, 24);
      if (connN) ctx.fillRect(px + 12, py, 24, 16);
      if (connS) ctx.fillRect(px + 12, py + 32, 24, 16);
      if (connW) ctx.fillRect(px, py + 12, 16, 24);
      if (connE) ctx.fillRect(px + 32, py + 12, 16, 24);
      // Cobblestone flecks
      ctx.fillStyle = biome.roadEdge;
      ctx.fillRect(px + 16, py + 18, 6, 3);
      ctx.fillRect(px + 26, py + 26, 6, 3);
      break;
    }

    case 'river': {
      ctx.fillStyle = biome.waterBase;
      ctx.fillRect(px, py, S, S);
      // Organic grassy riverbanks on land-facing edges
      const isWater = (nx: number, ny: number) => {
        const t = game.tiles[ny]?.[nx]?.terrain;
        return t === 'river' || t === 'bridge' || t === 'sea' || t === 'shoal' || t === 'harbor' || t === 'reef';
      };
      ctx.fillStyle = biome.plainsBase;
      if (tile.y > 0 && !isWater(tile.x, tile.y - 1)) ctx.fillRect(px, py, S, 5);
      if (tile.y < game.height - 1 && !isWater(tile.x, tile.y + 1)) ctx.fillRect(px, py + S - 5, S, 5);
      if (tile.x > 0 && !isWater(tile.x - 1, tile.y)) ctx.fillRect(px, py, 5, S);
      if (tile.x < game.width - 1 && !isWater(tile.x + 1, tile.y)) ctx.fillRect(px + S - 5, py, 5, S);

      const wave = Math.floor(timeMs / 350) % 2;
      ctx.fillStyle = biome.waterWave;
      ctx.fillRect(px + 8 + wave * 4, py + 14, 12, 3);
      ctx.fillRect(px + 22 - wave * 4, py + 28, 14, 3);
      ctx.fillRect(px + 12 + wave * 3, py + 38, 10, 2);
      break;
    }

    case 'sea': {
      ctx.fillStyle = biome.waterBase;
      ctx.fillRect(px, py, S, S);
      const wave = Math.floor(timeMs / 450 + tile.x + tile.y) % 2;
      ctx.fillStyle = biome.waterWave;
      ctx.fillRect(px + 6 + wave * 4, py + 14, 14, 2);
      ctx.fillRect(px + 22 - wave * 4, py + 32, 16, 2);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
      ctx.fillRect(px + 10 + wave * 4, py + 13, 6, 1);

      // Animated coastal foam along land-facing edges
      const isSeaLike = (nx: number, ny: number) => {
        const t = game.tiles[ny]?.[nx]?.terrain;
        return !t || t === 'sea' || t === 'reef' || t === 'harbor' || t === 'river' || t === 'bridge';
      };
      ctx.fillStyle = `rgba(224, 242, 254, ${0.42 + wave * 0.2})`;
      if (!isSeaLike(tile.x, tile.y - 1)) ctx.fillRect(px, py, S, 3);
      if (!isSeaLike(tile.x, tile.y + 1)) ctx.fillRect(px, py + S - 3, S, 3);
      if (!isSeaLike(tile.x - 1, tile.y)) ctx.fillRect(px, py, 3, S);
      if (!isSeaLike(tile.x + 1, tile.y)) ctx.fillRect(px + S - 3, py, 3, S);
      break;
    }

    case 'shoal': {
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px, py, S, S);
      ctx.fillStyle = '#fcd34d';
      ctx.fillRect(px + 6, py + 10, 10, 4);
      ctx.fillRect(px + 26, py + 28, 12, 4);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.fillRect(px, py + S - 6, S, 6);
      break;
    }

    case 'reef': {
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(px, py, S, S);
      // Jagged sea rocks + foam
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 8, py + 14, 12, 10);
      ctx.fillRect(px + 24, py + 24, 14, 10);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 10, py + 11, 7, 5);
      ctx.fillRect(px + 27, py + 21, 8, 5);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(px + 6, py + 24, 14, 2);
      ctx.fillRect(px + 23, py + 34, 16, 2);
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

      // Match the exact 5px grassy riverbanks on the land-facing sides so water never pokes out wider than the river
      ctx.fillStyle = biome.plainsBase;
      if (isVertical) {
        if (tile.y > 0 && !topIsRiver) ctx.fillRect(px, py, S, 5);
        if (tile.y < game.height - 1 && !bottomIsRiver) ctx.fillRect(px, py + S - 5, S, 5);
      } else {
        if (tile.x > 0 && !leftIsRiver) ctx.fillRect(px, py, 5, S);
        if (tile.x < game.width - 1 && !rightIsRiver) ctx.fillRect(px + S - 5, py, 5, S);
      }

      if (isVertical) {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(px + 10, py, S - 20, S);
        ctx.fillStyle = '#b45309';
        for (let i = 4; i < S; i += 8) {
          ctx.fillRect(px + 12, py + i, S - 24, 5);
        }
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 9, py, 3, S);
        ctx.fillRect(px + S - 12, py, 3, S);
      } else {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(px, py + 10, S, S - 20);
        ctx.fillStyle = '#b45309';
        for (let i = 4; i < S; i += 8) {
          ctx.fillRect(px + i, py + 12, 5, S - 24);
        }
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px, py + 9, S, 3);
        ctx.fillRect(px, py + S - 12, S, 3);
      }
      break;
    }

    case 'wall': {
      // Auto-tiled stone fortress wall connecting smoothly to neighboring walls & gates
      const isWall = (nx: number, ny: number) => {
        const t = game.tiles[ny]?.[nx]?.terrain;
        return t === 'wall' || t === 'gate';
      };
      const wN = isWall(tile.x, tile.y - 1);
      const wS = isWall(tile.x, tile.y + 1);
      const wW = isWall(tile.x - 1, tile.y);
      const wE = isWall(tile.x + 1, tile.y);

      ctx.fillStyle = '#334155';
      ctx.fillRect(px + (wW ? 0 : 4), py + (wN ? 0 : 4), S - (wW ? 0 : 4) - (wE ? 0 : 4), S - (wN ? 0 : 4) - (wS ? 0 : 4));
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + (wW ? 0 : 6), py + (wN ? 0 : 6), S - (wW ? 0 : 6) - (wE ? 0 : 6), S - (wN ? 0 : 6) - (wS ? 0 : 6));
      // Stone crenellations along top edge when exposed
      ctx.fillStyle = '#94a3b8';
      if (!wN) {
        ctx.fillRect(px + 4, py + 3, 10, 7);
        ctx.fillRect(px + 19, py + 3, 10, 7);
        ctx.fillRect(px + 34, py + 3, 10, 7);
      } else {
        ctx.fillRect(px + 10, py + 12, 8, 5);
        ctx.fillRect(px + 28, py + 28, 8, 5);
      }
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 12, py + 22, 10, 4);
      ctx.fillRect(px + 26, py + 34, 10, 4);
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

      // Stone gatehouse frame seamlessly matching the 4px inset of adjacent auto-tiled walls
      const gx0 = wW ? 0 : 4;
      const gy0 = wN ? 0 : 4;
      const gw = S - gx0 - (wE ? 0 : 4);
      const gh = S - gy0 - (wS ? 0 : 4);
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + gx0, py + gy0, gw, gh);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + gx0 + 2, py + gy0 + 2, gw - 4, gh - 4);

      // Twin stone buttresses & top lintel crenellations
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + gx0 + 2, py + gy0 + 1, 8, 6);
      ctx.fillRect(px + gx0 + gw - 10, py + gy0 + 1, 8, 6);

      // Arched timber & iron-bound portcullis door
      ctx.fillStyle = '#451a03';
      ctx.fillRect(px + 11, py + 11, S - 22, S - 19);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 13, py + 13, S - 26, S - 22);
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
      // Visible cracks on damaged Castle Gates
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
  }

  // Optional one-time Gold Supply Cache treasure chest
  if (tile.supplyGold && tile.supplyGold > 0) {
    const glint = 0.55 + Math.sin(timeMs / 210 + tile.x) * 0.45;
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
  biome: BiomePalette
): void {
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - 2, cy + 4, 4, 6);
  ctx.fillStyle = biome.treeLeafDark;
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy + 5);
  ctx.lineTo(cx, cy - 11);
  ctx.lineTo(cx + 9, cy + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = biome.treeLeafLight;
  ctx.fillRect(cx - 3, cy - 6, 4, 4);
}

function drawProperty(ctx: CanvasRenderingContext2D, tile: Tile, timeMs: number): void {
  const px = tile.x * TILE_SIZE;
  const py = tile.y * TILE_SIZE;
  const S = TILE_SIZE;
  const color = tile.owner ? REALM_COLORS[tile.owner].primary : '#94a3b8';
  const dark = tile.owner ? REALM_COLORS[tile.owner].dark : '#475569';
  const flagWave = Math.floor(timeMs / 280) % 2;

  if (tile.terrain === 'citadel') {
    // Grand Castle Keep
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 6, py + 16, S - 12, S - 20);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 15, py + 8, 18, S - 12);
    // Roofs / Banners
    ctx.fillStyle = color;
    ctx.fillRect(px + 6, py + 12, 10, 6);
    ctx.fillRect(px + S - 16, py + 12, 10, 6);
    ctx.fillRect(px + 15, py + 4, 18, 6);
    // Doorway
    ctx.fillStyle = dark;
    ctx.fillRect(px + 20, py + 30, 8, 14);
    // Waving flag
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + 23, py + 1, 2, 6);
    ctx.fillStyle = tile.owner ? REALM_COLORS[tile.owner].banner : '#e2e8f0';
    ctx.fillRect(px + 25, py + 1 + flagWave, 8, 4);
  } else if (tile.terrain === 'barracks') {
    // Stone Fortress Armory
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 8, py + 16, S - 16, S - 22);
    ctx.fillStyle = color;
    ctx.fillRect(px + 6, py + 11, S - 12, 7);
    ctx.fillStyle = dark;
    ctx.fillRect(px + 18, py + 26, 12, 16);
    // Anvil / sword emblem
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 22, py + 13, 4, 4);
  } else if (tile.terrain === 'aerie') {
    // Tall Sky Spire / Mage Tower
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 14, py + 14, 20, S - 18);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 10, py + 32, 28, 12);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(px + 11, py + 15);
    ctx.lineTo(px + S / 2, py + 3);
    ctx.lineTo(px + S - 11, py + 15);
    ctx.closePath();
    ctx.fill();
    // Glowing sky crystal
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 21, py + 19, 6, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 22, py + 2, 4, 4);
  } else if (tile.terrain === 'harbor') {
    // Coastal Shipyard over water
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(px, py, S, S);
    // Wooden pier
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px + 4, py + 28, S - 8, 12);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px + 8, py + 38, 4, 6);
    ctx.fillRect(px + S - 12, py + 38, 4, 6);
    // Boathouse & realm roof
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 10, py + 15, 22, 14);
    ctx.fillStyle = color;
    ctx.fillRect(px + 8, py + 10, 26, 6);
    // Wooden crane arm
    ctx.fillStyle = '#b45309';
    ctx.fillRect(px + 33, py + 12, 3, 18);
    ctx.fillRect(px + 28, py + 12, 10, 3);
  } else if (
    tile.terrain === 'war_shrine' ||
    tile.terrain === 'aegis_shrine' ||
    tile.terrain === 'sun_shrine'
  ) {
    // Ancient Stone Shrine Pedestal + Glowing Domain Sigil
    const pulse = 0.65 + Math.sin(timeMs / 240 + tile.x) * 0.35;
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 8, py + 34, S - 16, 8);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 11, py + 30, S - 22, 5);
    // Twin stone pillars
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 12, py + 14, 5, 17);
    ctx.fillRect(px + S - 17, py + 14, 5, 17);
    ctx.fillStyle = color;
    ctx.fillRect(px + 10, py + 11, S - 20, 4);

    if (tile.terrain === 'war_shrine') {
      // Glowing crimson-gold War Flame / Sword Sigil
      ctx.fillStyle = `rgba(251, 113, 133, ${pulse * 0.45})`;
      ctx.beginPath();
      ctx.arc(px + 24, py + 23, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(px + 22, py + 16, 4, 13);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(px + 19, py + 24, 10, 3);
    } else if (tile.terrain === 'aegis_shrine') {
      // Glowing sapphire-silver Guardian Shield Obelisk
      ctx.fillStyle = `rgba(56, 189, 248, ${pulse * 0.45})`;
      ctx.beginPath();
      ctx.arc(px + 24, py + 23, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + 19, py + 17, 10, 10);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(px + 21, py + 19, 6, 6);
    } else {
      // Radiant golden Sun Disc Sanctuary
      ctx.fillStyle = `rgba(250, 204, 21, ${pulse * 0.5})`;
      ctx.beginPath();
      ctx.arc(px + 24, py + 22, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(px + 24, py + 22, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 23, py + 21, 2, 2);
    }
  } else {
    // Village Cottage
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(px + 12, py + 22, S - 24, S - 28);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(px + 8, py + 23);
    ctx.lineTo(px + S / 2, py + 9);
    ctx.lineTo(px + S - 8, py + 23);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.fillRect(px + 21, py + 31, 6, 11);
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
  ctx: CanvasRenderingContext2D,
  game: GameState | null,
  unit: Unit,
  timeMs: number,
  alpha: number,
  offsetX = 0,
  offsetY = 0,
  hideBadges = false
): void {
  const px = unit.x * TILE_SIZE + offsetX;
  const py = unit.y * TILE_SIZE + offsetY;
  const isNaval =
    unit.type === 'longship' ||
    unit.type === 'war_galley' ||
    unit.type === 'galleon' ||
    unit.type === 'sea_serpent';
  const bob = unit.acted
    ? 0
    : isNaval
      ? Math.round(Math.sin(timeMs / 360 + unit.x * 1.1) * 1.5)
      : Math.round(Math.sin(timeMs / 260 + unit.x + unit.y * 0.5) * 1.5);
  const stride =
    unit.acted || hideBadges
      ? 0
      : Math.floor(timeMs / 300 + unit.x * 0.7 + unit.y * 0.5) % 2;
  const colors = REALM_COLORS[unit.owner];

  ctx.save();
  ctx.globalAlpha = unit.acted ? alpha * 0.62 : alpha;

  // Ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.ellipse(px + 24, py + 40, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const cy = py + bob;

  // Hero golden ring under feet (+ blazing elemental flame aura when Hero Power is active!)
  const heroPowerBlazing = Boolean(
    unit.heroId && game?.players[unit.owner].heroPowerActive
  );
  const heroValorReady = Boolean(
    unit.heroId && !heroPowerBlazing && (game?.players[unit.owner].valor ?? 0) >= 100
  );

  if (unit.heroId) {
    ctx.strokeStyle = heroPowerBlazing ? '#ffffff' : heroValorReady ? '#fde047' : '#facc15';
    ctx.lineWidth = heroPowerBlazing ? 3 : 2;
    ctx.beginPath();
    ctx.ellipse(px + 24, py + 40, heroPowerBlazing ? 19 : 17, heroPowerBlazing ? 8 : 7, 0, 0, Math.PI * 2);
    ctx.stroke();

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

  // Draw distinct pixel-art unit silhouettes (Ironhold faces left toward Solaria)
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

  switch (unit.type) {
    case 'swordsmen': {
      // Boots & armored legs (2-frame stride)
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 18, cy + 32 - stride, 4, 8);
      ctx.fillRect(px + 26, cy + 32 + stride, 4, 8 - stride);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px + 17, cy + 38 - stride, 5, 3);
      ctx.fillRect(px + 26, cy + 38, 6, 3);
      // Realm surcoat / tunic & leather belt
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 17, cy + 20, 14, 13);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 17, cy + 28, 14, 2);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 23, cy + 28, 3, 2);
      // Steel pauldrons (shoulders)
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 15, cy + 20, 4, 4);
      ctx.fillRect(px + 29, cy + 20, 4, 4);
      // Face & open-face steel helmet with noseguard
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px + 20, cy + 14, 8, 6);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(px + 18, cy + 10, 12, 5);
      ctx.fillRect(px + 18, cy + 14, 3, 5);
      ctx.fillRect(px + 23, cy + 14, 2, 4); // noseguard
      // Pointed heater shield (left hand)
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 11, cy + 22, 8, 9);
      ctx.beginPath();
      ctx.moveTo(px + 11, cy + 31);
      ctx.lineTo(px + 15, cy + 35);
      ctx.lineTo(px + 19, cy + 31);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.banner;
      ctx.fillRect(px + 13, cy + 24, 4, 5);
      // Raised broadsword with golden crossguard (right hand)
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 30, cy + 22, 7, 2);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 32, cy + 24, 3, 4);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 33, cy + 22);
      ctx.lineTo(px + 40, cy + 9);
      ctx.stroke();
      break;
    }

    case 'pikemen': {
      // Braced greaved legs (2-frame stride)
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 15, cy + 32 - stride, 4, 8);
      ctx.fillRect(px + 26, cy + 32 + stride, 4, 8 - stride);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px + 14, cy + 38 - stride, 6, 3);
      ctx.fillRect(px + 26, cy + 38, 6, 3);
      // Heavy brigandine torso & realm tabard
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + 16, cy + 20, 14, 13);
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 18, cy + 21, 10, 12);
      ctx.fillStyle = colors.banner;
      ctx.fillRect(px + 21, cy + 23, 4, 5);
      // Face & iconic wide-brimmed kettle-hat helmet
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px + 19, cy + 15, 8, 5);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 18, cy + 10, 10, 5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 14, cy + 14, 18, 3); // kettle brim
      // Diagonal long halberd/pike across body
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 12, cy + 37);
      ctx.lineTo(px + 38, cy + 6);
      ctx.stroke();
      // Gleaming halberd spear-point + axe blade
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(px + 35, cy + 9);
      ctx.lineTo(px + 42, cy + 2);
      ctx.lineTo(px + 40, cy + 11);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 34, cy + 10, 6, 4); // axe flange
      // Small realm tassel below blade
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 31, cy + 12, 4, 4);
      break;
    }

    case 'outriders': {
      // Light horse legs & hooves (2-frame trot)
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 13 - stride, cy + 31, 3, 8);
      ctx.fillRect(px + 18 + stride, cy + 32, 3, 7);
      ctx.fillRect(px + 28 - stride, cy + 31, 3, 8);
      ctx.fillRect(px + 33 + stride, cy + 30, 3, 8);
      // Tail
      ctx.fillStyle = '#451a03';
      ctx.fillRect(px + 8, cy + 25, 4, 7);
      // Horse torso, neck & head
      ctx.fillStyle = '#92400e';
      ctx.fillRect(px + 12, cy + 24, 22, 8);
      ctx.fillRect(px + 31, cy + 17, 5, 9);
      ctx.fillRect(px + 34, cy + 16, 6, 5);
      // Ear
      ctx.fillRect(px + 33, cy + 14, 2, 3);
      // Light rider & cloak
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 18, cy + 14, 9, 10);
      ctx.fillStyle = colors.dark;
      ctx.fillRect(px + 13, cy + 16, 5, 7);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px + 20, cy + 9, 6, 5);
      break;
    }

    case 'knights': {
      // Warhorse legs & hooves (2-frame trot)
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 12 - stride, cy + 32, 3, 8);
      ctx.fillRect(px + 17 + stride, cy + 33, 3, 7);
      ctx.fillRect(px + 27 - stride, cy + 32, 3, 8);
      ctx.fillRect(px + 32 + stride, cy + 31, 3, 9);
      // Flowing tail
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 7, cy + 24, 4, 8);
      ctx.fillRect(px + 6, cy + 28, 3, 5);
      // Horse body & draped cloth caparison
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + 11, cy + 23, 23, 9);
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 12, cy + 25, 21, 7);
      ctx.fillStyle = colors.banner;
      ctx.fillRect(px + 12, cy + 30, 21, 2);
      // Curved horse neck, armored chanfron & head
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + 31, cy + 16, 6, 10);
      ctx.fillRect(px + 34, cy + 15, 7, 6);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 36, cy + 15, 5, 3); // steel head armor
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 30, cy + 16, 2, 7); // mane
      // Armored knight rider in saddle
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(px + 18, cy + 13, 9, 11);
      // Steel great helm + dark visor slit
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(px + 19, cy + 6, 8, 7);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 23, cy + 9, 4, 2);
      // Flowing helmet plume
      ctx.fillStyle = colors.banner;
      ctx.fillRect(px + 14, cy + 5, 6, 3);
      ctx.fillRect(px + 12, cy + 7, 4, 3);
      // Pointed heater shield on side
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 15, cy + 16, 7, 8);
      ctx.fillStyle = colors.banner;
      ctx.fillRect(px + 17, cy + 18, 3, 4);
      // Angled jousting lance with fluttering pennant (no tank barrel!)
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + 25, cy + 19);
      ctx.lineTo(px + 42, cy + 4);
      ctx.stroke();
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 35, cy + 8, 6, 4);
      break;
    }

    case 'war_golem': {
      const coreGlow = 0.75 + Math.sin(timeMs / 240) * 0.25;
      // Massive stone legs
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 13, cy + 30, 7, 10);
      ctx.fillRect(px + 28, cy + 30, 7, 10);
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 12, cy + 37, 9, 4);
      ctx.fillRect(px + 27, cy + 37, 9, 4);
      // Broad armored stone torso & realm waist sash
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px + 13, cy + 14, 22, 17);
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 15, cy + 26, 18, 5);
      // Hunched stone shoulder slabs
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 7, cy + 12, 8, 9);
      ctx.fillRect(px + 33, cy + 12, 8, 9);
      // Heavy hanging stone fists
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 6, cy + 21, 7, 11);
      ctx.fillRect(px + 35, cy + 20, 7, 11);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 6, cy + 28, 7, 4);
      ctx.fillRect(px + 35, cy + 27, 7, 4);
      // Monolithic head with glowing arcane eyes
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 19, cy + 7, 10, 8);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + 21, cy + 10, 2, 2);
      ctx.fillRect(px + 25, cy + 10, 2, 2);
      // Pulsing arcane rune core on chest
      ctx.fillStyle = `rgba(56, 189, 248, ${coreGlow})`;
      ctx.fillRect(px + 20, cy + 17, 8, 7);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(px + 22, cy + 19, 4, 3);
      break;
    }

    case 'ballista': {
      // Heavy timber carriage tilted slightly upward
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px + 9, cy + 31);
      ctx.lineTo(px + 36, cy + 20);
      ctx.stroke();
      // Support strut
      ctx.fillStyle = '#92400e';
      ctx.fillRect(px + 22, cy + 24, 4, 9);
      // Realm banner cloth on carriage
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 15, cy + 25, 11, 5);
      // Two spoked wooden wheels with iron rims
      for (const wx of [14, 30]) {
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.arc(px + wx, cy + 34, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Spokes
        ctx.strokeStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(px + wx - 4, cy + 34);
        ctx.lineTo(px + wx + 4, cy + 34);
        ctx.moveTo(px + wx, cy + 30);
        ctx.lineTo(px + wx, cy + 38);
        ctx.stroke();
      }
      // Curved torsion crossbow arms (prod)
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 27, cy + 11);
      ctx.quadraticCurveTo(px + 35, cy + 19, px + 29, cy + 27);
      ctx.stroke();
      // Taut bowstring pulled back to windlass
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px + 27, cy + 11);
      ctx.lineTo(px + 15, cy + 26);
      ctx.lineTo(px + 29, cy + 27);
      ctx.stroke();
      // Loaded heavy siege bolt + iron arrowhead + fletching
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px + 15, cy + 26);
      ctx.lineTo(px + 42, cy + 14);
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(px + 44, cy + 13);
      ctx.lineTo(px + 38, cy + 13);
      ctx.lineTo(px + 40, cy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.banner;
      ctx.fillRect(px + 13, cy + 25, 4, 3); // fletching
      break;
    }

    case 'battle_mage': {
      const orbPulse = 0.7 + Math.sin(timeMs / 200) * 0.3;
      // Dark boots peeking below robe
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px + 17, cy + 36, 4, 4);
      ctx.fillRect(px + 25, cy + 36, 4, 4);
      // Flared wizard robe with gold hem & sash
      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.moveTo(px + 17, cy + 19);
      ctx.lineTo(px + 29, cy + 19);
      ctx.lineTo(px + 32, cy + 37);
      ctx.lineTo(px + 14, cy + 37);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 15, cy + 35, 16, 2); // gold hem
      ctx.fillRect(px + 21, cy + 20, 4, 15); // front stole
      // Face & flowing wizard beard
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px + 19, cy + 15, 8, 4);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(px + 20, cy + 18, 6, 4);
      // Wide-brimmed pointed wizard hat with bent tip
      ctx.fillStyle = colors.dark;
      ctx.fillRect(px + 12, cy + 14, 22, 3); // wide brim
      ctx.beginPath();
      ctx.moveTo(px + 15, cy + 14);
      ctx.lineTo(px + 22, cy + 4);
      ctx.lineTo(px + 17, cy + 5);
      ctx.lineTo(px + 30, cy + 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 16, cy + 12, 13, 2); // gold hatband
      // Gnarled wooden staff + pulsing glowing arcane orb
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 34, cy + 13, 3, 25);
      ctx.fillStyle = `rgba(56, 189, 248, ${orbPulse * 0.45})`;
      ctx.beginPath();
      ctx.arc(px + 35, cy + 10, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px + 35, cy + 10, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(px + 34, cy + 8, 2, 2);
      break;
    }

    case 'hero_paladin': {
      const capeWave = Math.round(Math.sin(timeMs / 200) * 1.5);
      if (unit.heroId === 'tilly') {
        // --- TILLY: Storm-Cavalry Champion on a Chestnut Charger with Crackling Lightning Lance ---
        ctx.fillStyle = '#451a03';
        ctx.fillRect(px + 10, cy + 32, 3, 8);
        ctx.fillRect(px + 16, cy + 33, 3, 7);
        ctx.fillRect(px + 28, cy + 31, 3, 9);
        ctx.fillRect(px + 33, cy + 30, 3, 9);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 10, cy + 38, 3, 2);
        ctx.fillRect(px + 16, cy + 38, 3, 2);
        ctx.fillRect(px + 28, cy + 38, 3, 2);
        ctx.fillRect(px + 33, cy + 37, 3, 2);
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(px + 5, cy + 23 + capeWave, 5, 8);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(px + 10, cy + 22, 24, 10);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(px + 13, cy + 24, 18, 7);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + 14, cy + 29, 16, 2);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(px + 31, cy + 14, 6, 11);
        ctx.fillRect(px + 34, cy + 13, 8, 6);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + 39, cy + 14, 3, 4);
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(px + 29, cy + 14, 3, 8);
        // Windswept crimson-gold scarf/cape
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(px + 7, cy + 13 + capeWave, 9, 5);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 8, cy + 17 + capeWave, 7, 2);
        // Tilly's armored torso
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 16, cy + 13, 12, 11);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(px + 17, cy + 14, 10, 9);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 17, cy + 20, 10, 2);
        // Tilly's face, eyes, rich brown hair & white-gold headband
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(px + 19, cy + 8, 7, 6);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 23, cy + 10, 2, 2);
        ctx.fillStyle = '#5c3317';
        ctx.fillRect(px + 17, cy + 5, 9, 4);
        ctx.fillRect(px + 16, cy + 8, 3, 6);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + 18, cy + 6, 8, 2);
        // Forward-couched crackling cyan Storm-Lance
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px + 19, cy + 18);
        ctx.lineTo(px + 45, cy + 11);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px + 33, cy + 14);
        ctx.lineTo(px + 46, cy + 11);
        ctx.stroke();
      } else {
        // --- WREN: Paladin-Knight on a White Destrier with Sun-Shield & Golden Greatsword ---
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(px + 11, cy + 32, 3, 8);
        ctx.fillRect(px + 17, cy + 33, 3, 7);
        ctx.fillRect(px + 27, cy + 32, 3, 8);
        ctx.fillRect(px + 32, cy + 31, 3, 9);
        ctx.fillStyle = '#334155';
        ctx.fillRect(px + 11, cy + 38, 3, 2);
        ctx.fillRect(px + 17, cy + 38, 3, 2);
        ctx.fillRect(px + 27, cy + 38, 3, 2);
        ctx.fillRect(px + 32, cy + 38, 3, 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + 6, cy + 24 + capeWave, 4, 8);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + 10, cy + 22, 24, 10);
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(px + 12, cy + 24, 20, 8);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 12, cy + 30, 20, 2);
        ctx.fillRect(px + 20, cy + 25, 4, 4);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + 31, cy + 14, 6, 11);
        ctx.fillRect(px + 34, cy + 13, 8, 6);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 36, cy + 13, 5, 3);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 38, cy + 16, 1, 1);
        ctx.fillStyle = '#1e40af';
        ctx.fillRect(px + 9, cy + 13 + capeWave, 8, 10);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 16, cy + 13, 12, 11);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(px + 17, cy + 14, 10, 9);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(px + 19, cy + 15, 6, 7);
        // Wren's face, eyes, bright blonde hair & golden royal crown
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(px + 19, cy + 8, 7, 6);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 23, cy + 10, 2, 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px + 16, cy + 6, 10, 3);
        ctx.fillRect(px + 15, cy + 8, 4, 7);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 18, cy + 4, 8, 3);
        ctx.fillRect(px + 21, cy + 2, 2, 2);
        // Radiant golden Sun-Shield on flank
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 14, cy + 16, 7, 9);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(px + 15, cy + 17, 5, 7);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px + 17, cy + 19, 2, 3);
        // Raised gleaming Sunblade greatsword
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 27, cy + 15, 7, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px + 29, cy + 2, 3, 13);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px + 30, cy + 3, 1, 11);
      }
      break;
    }

    case 'hero_warlord': {
      const capeWave = Math.round(Math.sin(timeMs / 210) * 1.5);
      if (unit.heroId === 'kael') {
        // --- HIGH ARTIFICER KAEL: Bronze Steam-Forged Exo-Knight with Glowing Furnace Core ---
        ctx.fillStyle = '#451a03';
        ctx.fillRect(px + 13, cy + 31, 7, 9);
        ctx.fillRect(px + 26, cy + 31, 7, 9);
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(px + 12, cy + 37, 9, 4);
        ctx.fillRect(px + 25, cy + 37, 9, 4);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 11, cy + 14, 24, 18);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(px + 13, cy + 16, 20, 14);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(px + 19, cy + 20, 8, 7);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px + 21, cy + 22, 4, 3);
        ctx.fillStyle = '#475569';
        ctx.fillRect(px + 10, cy + 8, 4, 8);
        ctx.fillRect(px + 32, cy + 8, 4, 8);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(px + 9, cy + 7, 6, 2);
        ctx.fillRect(px + 31, cy + 7, 6, 2);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(px + 18, cy + 8, 10, 7);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + 20, cy + 10, 6, 2);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(px + 36, cy + 10, 3, 27);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(px + 32, cy + 6, 11, 7);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(px + 35, cy + 8, 5, 3);
      } else if (unit.heroId === 'malakor') {
        // --- HIGH REGENT MALAKOR: Towering Obsidian Dread Sovereign with Flaming Greatsword ---
        ctx.fillStyle = '#581c87';
        ctx.beginPath();
        ctx.moveTo(px + 13, cy + 15);
        ctx.lineTo(px + 5 + capeWave, cy + 38);
        ctx.lineTo(px + 22, cy + 36);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(px + 15, cy + 30, 6, 10);
        ctx.fillRect(px + 26, cy + 30, 6, 10);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 13, cy + 15, 20, 16);
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(px + 17, cy + 17, 12, 12);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 14, cy + 27, 18, 2);
        ctx.fillStyle = '#312e81';
        ctx.fillRect(px + 9, cy + 13, 6, 7);
        ctx.fillRect(px + 31, cy + 13, 6, 7);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(px + 18, cy + 8, 10, 8);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(px + 20, cy + 11, 2, 2);
        ctx.fillRect(px + 25, cy + 11, 2, 2);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 17, cy + 5, 12, 3);
        ctx.fillRect(px + 17, cy + 2, 2, 3);
        ctx.fillRect(px + 22, cy + 1, 2, 4);
        ctx.fillRect(px + 27, cy + 2, 2, 3);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 32, cy + 20, 8, 2);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(px + 34, cy + 3, 4, 17);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(px + 35, cy + 5, 2, 14);
      } else {
        // --- WARDEN GARRICK: Armored Ironhold Warlord with Horned Helm & Battle-Maul ---
        ctx.fillStyle = colors.dark;
        ctx.beginPath();
        ctx.moveTo(px + 14, cy + 16);
        ctx.lineTo(px + 7 + capeWave, cy + 36);
        ctx.lineTo(px + 20, cy + 35);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(px + 15, cy + 31, 6, 9);
        ctx.fillRect(px + 26, cy + 31, 6, 9);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 14, cy + 37, 7, 4);
        ctx.fillRect(px + 26, cy + 37, 8, 4);
        ctx.fillStyle = '#475569';
        ctx.fillRect(px + 14, cy + 16, 19, 16);
        ctx.fillStyle = colors.primary;
        ctx.fillRect(px + 17, cy + 18, 13, 12);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 15, cy + 28, 17, 2);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(px + 10, cy + 15, 6, 6);
        ctx.fillRect(px + 31, cy + 15, 6, 6);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(px + 18, cy + 8, 11, 8);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 19, cy + 11, 9, 3);
        ctx.fillStyle = '#f87171';
        ctx.fillRect(px + 21, cy + 12, 2, 2);
        ctx.fillRect(px + 25, cy + 12, 2, 2);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 14, cy + 7, 4, 3);
        ctx.fillRect(px + 13, cy + 4, 3, 4);
        ctx.fillRect(px + 29, cy + 7, 4, 3);
        ctx.fillRect(px + 31, cy + 4, 3, 4);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 36, cy + 14, 3, 24);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(px + 31, cy + 6, 13, 9);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 36, cy + 4, 3, 2);
        ctx.fillStyle = colors.primary;
        ctx.fillRect(px + 33, cy + 15, 3, 4);
      }
      break;
    }

    case 'war_wagon': {
      // Armored covered medieval transport wagon
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 8, cy + 25, 32, 9);
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 10, cy + 15, 28, 12);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(px + 12, cy + 12, 24, 5); // rounded canopy top
      ctx.fillStyle = colors.banner;
      ctx.fillRect(px + 10, cy + 22, 28, 3);
      // Spoked wheels
      for (const wx of [14, 34]) {
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.arc(px + wx, cy + 35, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      break;
    }

    case 'trebuchet': {
      // Towering wooden A-frame siege engine
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 8, cy + 32, 32, 5);
      // A-frame struts
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 14, cy + 33);
      ctx.lineTo(px + 24, cy + 14);
      ctx.lineTo(px + 34, cy + 33);
      ctx.stroke();
      // Long throwing arm
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 10, cy + 22);
      ctx.lineTo(px + 39, cy + 7);
      ctx.stroke();
      // Heavy counterweight box (right/front)
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 29, cy + 16, 9, 10);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 31, cy + 18, 5, 6);
      // Boulder in sling (left/back)
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(px + 10, cy + 25, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'pegasus_skiff': {
      const flap = Math.round(Math.sin(timeMs / 140) * 4);
      // White winged Pegasus
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 13, cy + 22, 20, 8);
      ctx.fillRect(px + 30, cy + 15, 5, 9);
      ctx.fillRect(px + 33, cy + 14, 6, 4);
      // Flapping wings
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(px + 16, cy + 22);
      ctx.lineTo(px + 10, cy + 8 + flap);
      ctx.lineTo(px + 26, cy + 18);
      ctx.closePath();
      ctx.fill();
      // Realm saddle harness
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 17, cy + 21, 11, 7);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 19, cy + 23, 7, 3);
      break;
    }

    case 'gryphon_riders': {
      const flap = Math.round(Math.sin(timeMs / 130) * 4);
      // Golden lion hindquarters + eagle chest
      ctx.fillStyle = '#d97706';
      ctx.fillRect(px + 11, cy + 23, 20, 8);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 27, cy + 17, 7, 10);
      // Eagle beak
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 34, cy + 19, 5, 3);
      // Sweeping wings
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.moveTo(px + 16, cy + 23);
      ctx.lineTo(px + 8, cy + 7 + flap);
      ctx.lineTo(px + 28, cy + 18);
      ctx.closePath();
      ctx.fill();
      // Armored rider + spear
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 18, cy + 14, 8, 9);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(px + 19, cy + 9, 6, 5);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 26, cy + 13, 12, 2);
      break;
    }

    case 'wind_drakes': {
      const flap = Math.round(Math.sin(timeMs / 110) * 4);
      // Sleek aerial interceptor drake
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(px + 10, cy + 22, 24, 6);
      ctx.fillRect(px + 32, cy + 17, 8, 6);
      // Swept interceptor wings
      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.moveTo(px + 14, cy + 22);
      ctx.lineTo(px + 6, cy + 6 + flap);
      ctx.lineTo(px + 28, cy + 19);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(px + 35, cy + 18, 3, 2); // eye
      ctx.fillRect(px + 6, cy + 24, 6, 3); // tail fin
      break;
    }

    case 'dragon': {
      const flap = Math.round(Math.sin(timeMs / 160) * 4);
      // Massive winged wyrm
      ctx.fillStyle = colors.dark;
      ctx.beginPath();
      ctx.moveTo(px + 12, cy + 24);
      ctx.lineTo(px + 5, cy + 5 + flap);
      ctx.lineTo(px + 24, cy + 12 + flap);
      ctx.lineTo(px + 28, cy + 22);
      ctx.closePath();
      ctx.fill();
      // Scaly body & curled tail
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 12, cy + 23, 21, 10);
      ctx.fillRect(px + 5, cy + 27, 8, 4);
      // Long neck & horned dragon head
      ctx.fillRect(px + 30, cy + 14, 6, 12);
      ctx.fillRect(px + 33, cy + 12, 9, 7);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 31, cy + 9, 3, 4); // horn
      ctx.fillRect(px + 38, cy + 14, 2, 2); // glowing eye
      // Flickering flame ember at snout
      ctx.fillStyle = stride ? '#facc15' : '#fb923c';
      ctx.fillRect(px + 42, cy + 15 - stride, 4 + stride, 3);
      break;
    }

    case 'longship': {
      // Viking transport longship with shields
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 8, cy + 26, 32, 9);
      ctx.fillRect(px + 37, cy + 18, 4, 11); // dragon prow
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 39, cy + 16, 4, 4);
      // Row of round realm shields
      for (const sx of [13, 20, 27, 33]) {
        ctx.fillStyle = colors.primary;
        ctx.beginPath();
        ctx.arc(px + sx, cy + 28, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Mast & compact sail
      ctx.fillStyle = '#451a03';
      ctx.fillRect(px + 22, cy + 11, 2, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 16, cy + 13, 14, 8);
      break;
    }

    case 'war_galley': {
      // Sleek oared warship with bronze ram & realm sail
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 7, cy + 27, 31, 8);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 38, cy + 30, 6, 3); // bronze ram
      // Sweeping oars (2-frame rowing stroke)
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.5;
      const oarSweep = stride ? -2 : 2;
      for (const ox of [12, 18, 24, 30]) {
        ctx.beginPath();
        ctx.moveTo(px + ox, cy + 33);
        ctx.lineTo(px + ox - 3 + oarSweep, cy + 40);
        ctx.stroke();
      }
      // Subtle animated sea-foam wake
      ctx.fillStyle = 'rgba(224, 242, 254, 0.7)';
      ctx.fillRect(px + 8 + stride * 2, cy + 36, 12, 2);
      ctx.fillRect(px + 25 - stride * 2, cy + 36, 11, 2);
      // Tall billowing square sail
      ctx.fillStyle = '#451a03';
      ctx.fillRect(px + 22, cy + 7, 2, 21);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 13, cy + 9, 18, 14);
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 13, cy + 14, 18, 4);
      break;
    }

    case 'galleon': {
      // Grand multi-masted dreadnought flagship
      ctx.fillStyle = '#451a03';
      ctx.fillRect(px + 6, cy + 25, 36, 12);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 6, cy + 20, 12, 8); // stern castle
      // Cannon ports
      ctx.fillStyle = '#facc15';
      for (const cx of [14, 21, 28, 35]) {
        ctx.fillRect(px + cx, cy + 30, 3, 3);
      }
      // Twin masts & sails
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 14, cy + 8, 11, 14);
      ctx.fillRect(px + 27, cy + 6, 12, 16);
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 14, cy + 13, 11, 3);
      ctx.fillRect(px + 27, cy + 12, 12, 4);
      break;
    }

    case 'sun_cleric': {
      const auraGlow = 0.6 + Math.sin(timeMs / 200) * 0.35;
      // White-and-gold solar priestess robes (2-frame stride)
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(px + 17, cy + 18);
      ctx.lineTo(px + 30, cy + 18);
      ctx.lineTo(px + 33, cy + 39 - stride);
      ctx.lineTo(px + 14, cy + 39);
      ctx.closePath();
      ctx.fill();
      // Realm stole & golden sash
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 20, cy + 19, 7, 18);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 16, cy + 35, 15, 2);
      ctx.fillRect(px + 22, cy + 21, 3, 10);
      // Hood, face & golden halo circlet
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(px + 17, cy + 9, 13, 9);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px + 20, cy + 12, 8, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 22, cy + 14, 2, 2);
      ctx.fillRect(px + 26, cy + 14, 2, 2);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 19, cy + 7, 9, 2);
      // Radiant Sun-Staff
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(px + 34, cy + 13, 3, 25);
      ctx.fillStyle = `rgba(250, 204, 21, ${auraGlow * 0.55})`;
      ctx.beginPath();
      ctx.arc(px + 35, cy + 10, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(px + 35, cy + 10, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sea_serpent': {
      // Coiled emerald-azure sea-dragon cresting the waves
      ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.fillRect(px + 7 + stride * 2, cy + 35, 32, 3);
      // Rear & mid coils
      ctx.fillStyle = colors.dark;
      ctx.beginPath();
      ctx.arc(px + 14, cy + 31, 6, Math.PI, 0);
      ctx.arc(px + 25, cy + 31, 7, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0d9488';
      ctx.beginPath();
      ctx.arc(px + 14, cy + 32, 5, Math.PI, 0);
      ctx.arc(px + 25, cy + 32, 6, Math.PI, 0);
      ctx.fill();
      // Rising neck & horned serpent head
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(px + 29, cy + 16, 7, 19);
      ctx.fillRect(px + 32, cy + 12, 10, 8);
      // Realm dorsal fin ridge
      ctx.fillStyle = colors.primary;
      ctx.fillRect(px + 26, cy + 15, 4, 10);
      ctx.fillRect(px + 12, cy + 23, 4, 4);
      ctx.fillRect(px + 23, cy + 22, 4, 4);
      // Glowing golden eye & fangs
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 37, cy + 14, 3, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 39, cy + 19, 2, 3);
      break;
    }

    case 'hero_gryphon': {
      const flap = Math.round(Math.sin(timeMs / 130) * 4);
      // --- PERCY: Royal Gryphon Lord with Layered Feathered Wings & Sky-Halberd ---
      // Golden lion hindquarters & tufted tail
      ctx.fillStyle = '#b45309';
      ctx.fillRect(px + 6, cy + 25, 5, 3);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(px + 10, cy + 22, 22, 9);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(px + 12, cy + 31, 4, 6);
      ctx.fillRect(px + 26, cy + 31, 4, 6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 11, cy + 36, 5, 2); // golden talons
      ctx.fillRect(px + 26, cy + 36, 5, 2);
      // Snow-white eagle chest, neck & hooked golden beak
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + 26, cy + 15, 10, 13);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 36, cy + 17, 6, 3);
      ctx.fillRect(px + 40, cy + 19, 2, 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 33, cy + 17, 2, 2); // sharp eagle eye
      // Majestic animated feathered wings (white + sky-blue + gold tips)
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(px + 14, cy + 22);
      ctx.lineTo(px + 4, cy + 3 + flap);
      ctx.lineTo(px + 28, cy + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + 8, cy + 10 + flap, 12, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 6, cy + 5 + flap, 7, 3);
      // Percy's sky-captain armor, face, dirty-blonde/honey-brown hair & winged headband
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(px + 17, cy + 14, 9, 9);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 17, cy + 19, 9, 2);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(px + 19, cy + 8, 7, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 23, cy + 10, 2, 2);
      ctx.fillStyle = '#c28b42'; // warm dirty-blonde / honey-brown hair
      ctx.fillRect(px + 16, cy + 6, 10, 3);
      ctx.fillRect(px + 16, cy + 8, 3, 6);
      ctx.fillStyle = '#e0f2fe'; // winged sky-captain band
      ctx.fillRect(px + 17, cy + 6, 8, 2);
      // Gleaming sky-halberd raised diagonally
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px + 24, cy + 19);
      ctx.lineTo(px + 41, cy + 4);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(px + 38, cy + 2, 5, 5);
      break;
    }

    case 'hero_stormmage': {
      const orbPulse = 0.7 + Math.sin(timeMs / 180) * 0.3;
      const hover = Math.round(Math.sin(timeMs / 240) * 2);
      if (unit.heroId === 'mona') {
        // --- MONA: Sun-Arcane Archmage with Floating Sun-Orb Staff & Orbiting Rune ---
        const my = cy + hover;
        // Flowing royal-indigo & gold archmage robes
        ctx.fillStyle = '#312e81';
        ctx.beginPath();
        ctx.moveTo(px + 15, my + 18);
        ctx.lineTo(px + 31, my + 18);
        ctx.lineTo(px + 35, my + 39);
        ctx.lineTo(px + 11, my + 39);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#4f46e5';
        ctx.fillRect(px + 18, my + 19, 10, 18);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 14, my + 36, 18, 2);
        ctx.fillRect(px + 21, my + 22, 4, 10); // gold arcane stole
        // Mona's face, expressive eyes, rich brown hair & golden crescent circlet
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(px + 19, my + 11, 8, 6);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 21, my + 13, 2, 2);
        ctx.fillRect(px + 25, my + 13, 2, 2);
        ctx.fillStyle = '#5c3317'; // rich brown hair
        ctx.fillRect(px + 16, my + 7, 14, 5);
        ctx.fillRect(px + 15, my + 10, 4, 8);
        ctx.fillRect(px + 27, my + 10, 4, 8);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 19, my + 6, 8, 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + 22, my + 5, 2, 2);
        // Golden Sun-Arcane Staff + radiant floating sun-orb
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(px + 35, my + 12, 3, 25);
        ctx.fillStyle = `rgba(250, 204, 21, ${orbPulse * 0.55})`;
        ctx.beginPath();
        ctx.arc(px + 36, my + 9, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px + 36, my + 9, 4, 0, Math.PI * 2);
        ctx.fill();
        // Orbiting cyan arcane mote
        const rx = px + 36 + Math.cos(timeMs / 260) * 7;
        const ry = my + 9 + Math.sin(timeMs / 260) * 4;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(rx - 1, ry - 1, 3, 3);
      } else {
        // --- ADMIRAL VESPERA: Storm Archmage with Sea-Crown & Lightning Trident-Staff ---
        const vy = cy + hover;
        ctx.fillStyle = '#4c1d95';
        ctx.beginPath();
        ctx.moveTo(px + 15, vy + 18);
        ctx.lineTo(px + 31, vy + 18);
        ctx.lineTo(px + 35, vy + 39);
        ctx.lineTo(px + 11, vy + 39);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#7e22ce';
        ctx.fillRect(px + 18, vy + 19, 10, 18);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(px + 14, vy + 36, 18, 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(px + 19, vy + 12, 8, 5);
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(px + 20, vy + 14, 2, 2);
        ctx.fillRect(px + 24, vy + 14, 2, 2);
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(px + 16, vy + 7, 14, 6);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 17, vy + 4, 12, 3);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(px + 34, vy + 11, 3, 27);
        ctx.fillStyle = `rgba(168, 85, 247, ${orbPulse * 0.55})`;
        ctx.beginPath();
        ctx.arc(px + 35, vy + 9, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e879f9';
        ctx.beginPath();
        ctx.arc(px + 35, vy + 9, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }

  ctx.restore();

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

    // Cargo pip indicator for loaded transports (bottom-left)
    if (unit.cargo && unit.cargo.length > 0) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 2, py + TILE_SIZE - 15, 16, 13);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`+${unit.cargo.length}`, px + 10, py + TILE_SIZE - 5);
    }

    // Displayed HP badge (bottom-right)
    const hpDisp = displayedHp(unit.hp);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + TILE_SIZE - 18, py + TILE_SIZE - 15, 16, 13);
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
  const px = x * TILE_SIZE;
  const py = y * TILE_SIZE;
  const pulse = 0.28 + Math.sin(timeMs / 180) * 0.12;
  ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
  ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3;
  ctx.strokeRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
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
