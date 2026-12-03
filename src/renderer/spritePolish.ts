import type { HeroId, TerrainType, Unit } from '@/engine/types';

export interface SpritePolishConfig {
  // ── Locked Rounds 1 & 2 Base (1+3+4 Map, +6b Cutscene Snap, +3x HD-2D) ──
  selOutRim: boolean;
  directionalShading: boolean;
  contactShadows: boolean;
  heroRegalia: boolean;
  steppedIdle: boolean;
  pixelSnap: boolean;
  cutscenePixelSnap: boolean;
  celBandLighting: boolean;
  factionPennants: boolean;
  baseAtmosphere: boolean;
  specularSweep: boolean;
  supersample3x: boolean;
  heroicElevation: boolean;

  // ── Final Round 3 Layers (Subtle, zero-clutter optical & craft polish) ──
  /** R3-1: Subtle rich color grade (contrast + saturation pop so factions sing against every biome) */
  colorGradePop: boolean;
  /** R3-2: Chiseled inner bevel contour (0.5px sunlit top-left rim + 0.5px lower-right ink tuck) */
  chiseledBevel: boolean;
  /** R3-3: Subtle terrain bounce-light on lower 15% of sprite (seats units physically in the world) */
  terrainBounce: boolean;
  /** R3-4: Refined royal double-ring ground halo under Heroes */
  refinedHeroRing: boolean;
  /** R3-5: Crisp beveled micro-plaques for HP & Hero/Veteran badges */
  beveledBadges: boolean;
  /** R3-6: Ultra-crisp 4x Studio HD-2D supersampling on top-down map */
  supersample4x: boolean;
}

export interface SpritePolishPreset {
  pass: number;
  round: 1 | 2 | 3;
  name: string;
  shortName: string;
  description: string;
  config: SpritePolishConfig;
}

const R2_LOCKED_BASE: SpritePolishConfig = {
  selOutRim: true,
  directionalShading: false,
  contactShadows: true,
  heroRegalia: true,
  steppedIdle: false,
  pixelSnap: false,
  cutscenePixelSnap: true,
  celBandLighting: false,
  factionPennants: false,
  baseAtmosphere: false,
  specularSweep: false,
  supersample3x: true,
  heroicElevation: false,
  colorGradePop: false,
  chiseledBevel: false,
  terrainBounce: false,
  refinedHeroRing: false,
  beveledBadges: false,
  supersample4x: false,
};

export const SPRITE_POLISH_PRESETS: SpritePolishPreset[] = [
  {
    pass: 0,
    round: 3,
    name: 'R3-0 — Locked R1+R2 Base (1+3+4 + 3× HD-2D)',
    shortName: 'R3-0 Base',
    description: 'Your locked 1+3+4 + 3× HD-2D map & Cutscene Pixel-Snap (white flicker removed).',
    config: { ...R2_LOCKED_BASE },
  },
  {
    pass: 1,
    round: 3,
    name: 'R3-1 — Rich Faction Color Grade',
    shortName: 'R3-1 Color Pop',
    description: 'Subtle contrast & saturation lift so Solaria gold/blue and Ironhold crimson pop cleanly.',
    config: { ...R2_LOCKED_BASE, colorGradePop: true },
  },
  {
    pass: 2,
    round: 3,
    name: 'R3-2 — Chiseled Armor Bevel Contour',
    shortName: 'R3-2 Bevel',
    description: 'Adds a whisper-thin top-left sunlit rim & lower-right edge tuck for sculpted 3D clarity.',
    config: { ...R2_LOCKED_BASE, colorGradePop: true, chiseledBevel: true },
  },
  {
    pass: 3,
    round: 3,
    name: 'R3-3 — Subtle Terrain Bounce-Light',
    shortName: 'R3-3 Bounce',
    description: 'Gently reflects water blue, meadow warmth, or alpine cool onto the bottom 15% of each sprite.',
    config: {
      ...R2_LOCKED_BASE,
      colorGradePop: true,
      chiseledBevel: true,
      terrainBounce: true,
    },
  },
  {
    pass: 4,
    round: 3,
    name: 'R3-4 — Refined Royal Hero Ring',
    shortName: 'R3-4 Hero Ring',
    description: 'Upgrades the flat yellow oval under Heroes to a sleek double-ring royal medallion halo.',
    config: {
      ...R2_LOCKED_BASE,
      colorGradePop: true,
      chiseledBevel: true,
      terrainBounce: true,
      refinedHeroRing: true,
    },
  },
  {
    pass: 5,
    round: 3,
    name: 'R3-5 — Beveled Micro-HUD Badges',
    shortName: 'R3-5 Badges',
    description: 'Replaces flat HP/Hero squares with crisp beveled pixel-art micro-plaques.',
    config: {
      ...R2_LOCKED_BASE,
      colorGradePop: true,
      chiseledBevel: true,
      terrainBounce: true,
      refinedHeroRing: true,
      beveledBadges: true,
    },
  },
  {
    pass: 6,
    round: 3,
    name: 'R3-6 — 4× Studio HD-2D Supersampling',
    shortName: 'R3-6 4× HD-2D',
    description: 'Pushes map sprite rendering to ultra-clean 4× supersampling at every zoom level.',
    config: {
      ...R2_LOCKED_BASE,
      colorGradePop: true,
      chiseledBevel: true,
      terrainBounce: true,
      refinedHeroRing: true,
      beveledBadges: true,
      supersample4x: true,
    },
  },
];

let activePolishConfig: SpritePolishConfig = { ...SPRITE_POLISH_PRESETS[1].config };
let activePolishPass = 1;

export function getSpritePolishConfig(): SpritePolishConfig {
  return activePolishConfig;
}

export function getSpritePolishPass(): number {
  return activePolishPass;
}

export function setSpritePolishPass(pass: number): SpritePolishConfig {
  const clamped = Math.max(0, Math.min(SPRITE_POLISH_PRESETS.length - 1, pass));
  activePolishPass = clamped;
  activePolishConfig = { ...SPRITE_POLISH_PRESETS[clamped].config };
  return activePolishConfig;
}

export function setSpritePolishLayer(
  layer: keyof SpritePolishConfig,
  enabled: boolean
): SpritePolishConfig {
  activePolishConfig = { ...activePolishConfig, [layer]: enabled };
  const matched = SPRITE_POLISH_PRESETS.find((p) =>
    (Object.keys(p.config) as Array<keyof SpritePolishConfig>).every(
      (k) => p.config[k] === activePolishConfig[k]
    )
  );
  activePolishPass = matched ? matched.pass : -1;
  return activePolishConfig;
}

/**
 * R1-3 (+ R2-6 airborne elevation offset): Terrain-aware 2-ring grounded contact shadow.
 */
export function drawPolishedContactShadow(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  shadowScale: number,
  isAir: boolean,
  isNaval: boolean,
  terrain?: TerrainType,
  heroicElevation = false
): void {
  const isWater = terrain === 'sea' || terrain === 'reef' || terrain === 'river';
  const isMountain = terrain === 'mountain';
  const outerColor = isWater
    ? 'rgba(7, 24, 52, 0.34)'
    : isMountain
      ? 'rgba(15, 23, 42, 0.32)'
      : 'rgba(20, 14, 10, 0.26)';
  const coreColor = isWater
    ? 'rgba(4, 14, 34, 0.56)'
    : 'rgba(9, 13, 24, 0.52)';

  const elevX = isAir && heroicElevation ? 3 : 0;
  const elevY = isAir && heroicElevation ? 3 : 0;
  const elevShrink = isAir && heroicElevation ? 0.84 : 1;

  const cy = (isNaval ? py + 41 : py + 40.5) + elevY;
  const rxOuter = (isNaval ? 18 : isAir ? 14 : 16.5) * shadowScale * elevShrink;
  const ryOuter = (isNaval ? 6.5 : isAir ? 5 : 6) * shadowScale * elevShrink;
  const rxCore = (isNaval ? 13 : isAir ? 9 : 11.5) * shadowScale * elevShrink;
  const ryCore = (isNaval ? 4 : isAir ? 3.2 : 3.8) * shadowScale * elevShrink;

  ctx.fillStyle = outerColor;
  ctx.beginPath();
  ctx.ellipse(px + 24 + elevX, cy, rxOuter, ryOuter, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.ellipse(px + 24 + elevX, cy - 0.5, rxCore, ryCore, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * R3-4: Sleek royal double-ring ground halo under Heroes (subtle, crisp, zero visual noise).
 */
export function drawRefinedHeroRing(
  ctx: CanvasRenderingContext2D,
  unit: Unit,
  px: number,
  py: number,
  heroPowerBlazing: boolean,
  heroValorReady: boolean,
  timeMs: number
): void {
  const cx = px + 24;
  const cy = py + 40;
  const isSol = unit.owner === 'solaria';
  const pulse = 0.8 + Math.sin(timeMs / 480 + unit.x) * 0.16;

  ctx.save();
  // Soft tinted fill inside ring
  ctx.fillStyle = heroPowerBlazing
    ? isSol
      ? 'rgba(254, 240, 138, 0.28)'
      : 'rgba(248, 113, 113, 0.28)'
    : isSol
      ? 'rgba(250, 204, 21, 0.12)'
      : 'rgba(239, 68, 68, 0.12)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, heroPowerBlazing ? 19 : 16.5, heroPowerBlazing ? 7.5 : 6.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp outer royal ring
  ctx.strokeStyle = heroPowerBlazing
    ? '#ffffff'
    : heroValorReady
      ? '#fef08a'
      : isSol
        ? '#facc15'
        : '#f87171';
  ctx.globalAlpha = pulse;
  ctx.lineWidth = heroPowerBlazing ? 2.4 : 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, heroPowerBlazing ? 19 : 16.5, heroPowerBlazing ? 7.5 : 6.2, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle inner fine thread
  ctx.strokeStyle = isSol ? 'rgba(254, 249, 195, 0.65)' : 'rgba(254, 202, 202, 0.55)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(cx, cy, heroPowerBlazing ? 15.5 : 13.5, heroPowerBlazing ? 5.8 : 4.8, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp cardinal ticks (left & right)
  ctx.fillStyle = isSol ? '#fef08a' : '#fca5a5';
  ctx.fillRect(cx - 18.5, cy - 1, 2.5, 2);
  ctx.fillRect(cx + 16, cy - 1, 2.5, 2);
  ctx.restore();
}

/**
 * R2-6: Subtle Heroic Backlight Rim-Glow behind Heroes.
 */
export function drawHeroicBacklight(
  ctx: CanvasRenderingContext2D,
  unit: Unit,
  px: number,
  cy: number,
  timeMs: number
): void {
  if (!unit.heroId) return;
  const pulse = 0.22 + Math.sin(timeMs / 420 + unit.x) * 0.06;
  const cx = px + 24;
  const centerY = cy + 23;
  const grad = ctx.createRadialGradient(cx, centerY, 4, cx, centerY, 21);
  if (unit.owner === 'solaria') {
    grad.addColorStop(0, `rgba(254, 240, 138, ${pulse + 0.12})`);
    grad.addColorStop(0.55, `rgba(56, 189, 248, ${pulse * 0.55})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  } else {
    grad.addColorStop(0, `rgba(248, 113, 113, ${pulse + 0.1})`);
    grad.addColorStop(0.55, `rgba(168, 85, 247, ${pulse * 0.55})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  }
  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, centerY, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * R2-3: Subtle base atmosphere micro-FX.
 */
export function drawBaseAtmosphereFx(
  ctx: CanvasRenderingContext2D,
  unit: Unit,
  px: number,
  py: number,
  timeMs: number,
  isAir: boolean,
  isNaval: boolean
): void {
  if (unit.acted) return;
  const phase = (timeMs / 520 + unit.x * 0.61 + unit.y * 0.37) % 1;
  ctx.save();
  if (isNaval) {
    ctx.globalAlpha = (1 - phase) * 0.78;
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(px + 11 + Math.round(phase * 5), py + 39, 3, 1.5);
    ctx.fillRect(px + 34 - Math.round(phase * 4), py + 41, 2.5, 1.5);
  } else if (isAir) {
    const shift = Math.round(phase * 7);
    ctx.globalAlpha = (1 - phase) * 0.55;
    ctx.fillStyle = unit.owner === 'solaria' ? '#bae6fd' : '#e9d5ff';
    ctx.fillRect(px + 12 - shift, py + 34, 6, 1.2);
    ctx.fillRect(px + 28 + shift * 0.5, py + 36, 5, 1.2);
  } else if (
    unit.type === 'battle_mage' ||
    unit.type === 'sun_cleric' ||
    unit.type === 'hero_stormmage'
  ) {
    const lift = Math.round(phase * 9);
    ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.85;
    ctx.fillStyle =
      unit.type === 'sun_cleric'
        ? '#86efac'
        : unit.owner === 'solaria'
          ? '#fde047'
          : '#e879f9';
    ctx.fillRect(px + 12, py + 36 - lift, 2, 2);
    ctx.fillRect(px + 34, py + 33 - ((lift + 4) % 9), 2, 2);
  } else if (
    unit.type === 'knights' ||
    unit.type === 'outriders' ||
    unit.type === 'war_golem' ||
    unit.type === 'hero_paladin' ||
    unit.type === 'hero_warlord'
  ) {
    const drift = Math.round(phase * 5);
    ctx.globalAlpha = (1 - phase) * 0.42;
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(px + 13 - drift, py + 39, 2.5, 2);
    ctx.fillRect(px + 32 + drift * 0.6, py + 40, 2, 1.5);
  }
  ctx.restore();
}

/**
 * R2-2: Animated fluttering faction pennants.
 */
export function drawFactionPennant(
  ctx: CanvasRenderingContext2D,
  unit: Unit,
  px: number,
  cy: number,
  timeMs: number
): void {
  const showPennant =
    Boolean(unit.heroId) ||
    unit.type === 'knights' ||
    unit.type === 'pikemen' ||
    unit.type === 'galleon' ||
    unit.type === 'war_golem' ||
    unit.type === 'war_wagon';
  if (!showPennant) return;

  const wave = Math.floor(timeMs / 240 + unit.x * 0.8 + unit.y * 0.4) % 3;
  const dy1 = wave === 1 ? -1 : wave === 2 ? 0.5 : 0;
  const dy2 = wave === 2 ? -1.2 : wave === 0 ? 0.8 : 0;
  const isSol = unit.owner === 'solaria';
  const dir = isSol ? -1 : 1;

  const anchorX = isSol ? px + 14 : px + 34;
  const anchorY = unit.heroId ? cy + 8 : cy + 10;

  ctx.save();
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(anchorX - 0.5, anchorY - 2, 1.5, 9);
  ctx.fillStyle = isSol ? '#fde047' : '#f87171';
  ctx.fillRect(anchorX - 1, anchorY - 3, 2.5, 2);

  const mainColor = isSol ? '#2563eb' : '#b91c1c';
  const trimColor = isSol ? '#facc15' : '#fda4af';
  ctx.fillStyle = mainColor;
  ctx.fillRect(anchorX + dir * 1, anchorY + dy1, dir * 5, 3.2);
  ctx.fillRect(anchorX + dir * 5.5, anchorY + 0.5 + dy2, dir * 4, 2.2);
  ctx.fillStyle = trimColor;
  ctx.fillRect(anchorX + dir * 1, anchorY + dy1, dir * 5, 1);
  ctx.fillRect(anchorX + dir * 5.5, anchorY + 0.5 + dy2, dir * 3, 0.9);
  ctx.restore();
}

/**
 * R1-4 (Back Layer): Draws Hero regalia elements that pass BEHIND the Hero's sprite
 * (e.g. the back half of Mona's orbiting arcane motes so they naturally occlude behind her!).
 */
export function drawHeroRegaliaBehind(
  ctx: CanvasRenderingContext2D,
  unit: Unit,
  px: number,
  cy: number,
  timeMs: number
): void {
  if (unit.heroId !== 'mona') return;
  const angle = (Math.floor(timeMs / 160) * Math.PI) / 4;
  ctx.save();
  // Orb 1 (violet-gold) — draw behind Mona when sin(angle) < 0
  if (Math.sin(angle) < 0) {
    const m1x = Math.round(px + 24 + Math.cos(angle) * 14);
    const m1y = Math.round(cy + 20 + Math.sin(angle) * 6);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(m1x - 1, m1y - 1, 3, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(m1x, m1y, 1.5, 1.5);
  }
  // Orb 2 (azure-white) — draw behind Mona when sin(angle + PI) < 0
  if (Math.sin(angle + Math.PI) < 0) {
    const m2x = Math.round(px + 24 + Math.cos(angle + Math.PI) * 14);
    const m2y = Math.round(cy + 20 + Math.sin(angle + Math.PI) * 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(m2x - 1, m2y - 1, 3, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(m2x, m2y, 1.5, 1.5);
  }
  ctx.restore();
}

/**
 * R1-4 (Front Layer): Signature Hero Regalia drawn in front of the Hero's sprite.
 */
export function drawHeroRegaliaAccents(
  ctx: CanvasRenderingContext2D,
  unit: Unit,
  px: number,
  cy: number,
  timeMs: number
): void {
  if (!unit.heroId) return;
  const step = Math.floor(timeMs / 220 + unit.x * 0.7) % 4;
  const heroId: HeroId = unit.heroId;
  ctx.save();
  if (heroId === 'wren') {
    const gleam = step === 0 || step === 2 ? 1 : 0.45;
    ctx.globalAlpha = gleam;
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(px + 23, cy + 5, 2, 4);
    ctx.fillRect(px + 22, cy + 6, 4, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 23, cy + 6, 2, 2);
  } else if (heroId === 'percy') {
    const shift = step % 2;
    ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
    ctx.fillRect(px + 6 - shift, cy + 14 + shift, 7, 1.5);
    ctx.fillRect(px + 4 + shift, cy + 19 - shift, 6, 1.5);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(px + 8 - shift, cy + 14 + shift, 3, 1.5);
  } else if (heroId === 'mona') {
    const angle = (Math.floor(timeMs / 160) * Math.PI) / 4;
    // Only draw each orb in front of Mona during the front half of its orbit (sin >= 0)
    if (Math.sin(angle) >= 0) {
      const m1x = Math.round(px + 24 + Math.cos(angle) * 14);
      const m1y = Math.round(cy + 20 + Math.sin(angle) * 6);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(m1x - 1, m1y - 1, 3, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(m1x, m1y, 1.5, 1.5);
    }
    if (Math.sin(angle + Math.PI) >= 0) {
      const m2x = Math.round(px + 24 + Math.cos(angle + Math.PI) * 14);
      const m2y = Math.round(cy + 20 + Math.sin(angle + Math.PI) * 6);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(m2x - 1, m2y - 1, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(m2x, m2y, 1.5, 1.5);
    }
  } else if (heroId === 'tilly') {
    const flutter = step % 2 === 0 ? 0 : 1.5;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 33, cy + 11 + flutter, 7, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(px + 34, cy + 13 - flutter * 0.5, 6, 1.5);
  } else if (heroId === 'garrick' || heroId === 'kael') {
    const lift = (step * 2) % 6;
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(px + 11, cy + 20 - lift, 2, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(px + 34, cy + 17 - ((lift + 3) % 6), 2, 2);
  } else if (heroId === 'vespera' || heroId === 'malakor') {
    const lift = (step * 2) % 6;
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(px + 10, cy + 18 - lift, 2.5, 2.5);
    ctx.fillStyle = '#f87171';
    ctx.fillRect(px + 35, cy + 22 - ((lift + 2) % 6), 2.5, 2.5);
  }
  ctx.restore();
}

export function applyDirectionalShadingPass(
  rawCtx: CanvasRenderingContext2D,
  bufSize: number,
  isSolaria: boolean
): void {
  rawCtx.save();
  rawCtx.globalCompositeOperation = 'source-atop';
  const grad = rawCtx.createLinearGradient(0, 0, bufSize, bufSize);
  grad.addColorStop(0, isSolaria ? 'rgba(254, 249, 195, 0.22)' : 'rgba(254, 215, 170, 0.16)');
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(1, isSolaria ? 'rgba(15, 23, 66, 0.24)' : 'rgba(28, 7, 18, 0.28)');
  rawCtx.fillStyle = grad;
  rawCtx.fillRect(0, 0, bufSize, bufSize);
  rawCtx.restore();
}

export function applyCelBandLightingPass(
  rawCtx: CanvasRenderingContext2D,
  bufSize: number,
  isSolaria: boolean
): void {
  rawCtx.save();
  rawCtx.globalCompositeOperation = 'source-atop';
  rawCtx.fillStyle = isSolaria ? 'rgba(254, 249, 195, 0.16)' : 'rgba(254, 215, 170, 0.13)';
  rawCtx.fillRect(0, 0, bufSize, Math.round(bufSize * 0.32));
  rawCtx.fillStyle = isSolaria ? 'rgba(15, 23, 66, 0.18)' : 'rgba(28, 7, 18, 0.22)';
  rawCtx.fillRect(0, Math.round(bufSize * 0.72), bufSize, bufSize);
  rawCtx.restore();
}

/**
 * R3-3: Subtle Ambient Ground Bounce-Light on lower 15% of the sprite so units feel seated in the world.
 */
export function applyTerrainBouncePass(
  rawCtx: CanvasRenderingContext2D,
  bufSize: number,
  terrain?: TerrainType
): void {
  const isWater = terrain === 'sea' || terrain === 'reef' || terrain === 'river';
  const isWoods = terrain === 'woods';
  const isMountain = terrain === 'mountain';
  const tint = isWater
    ? 'rgba(56, 189, 248, 0.22)'
    : isWoods
      ? 'rgba(34, 197, 94, 0.16)'
      : isMountain
        ? 'rgba(148, 163, 184, 0.18)'
        : 'rgba(253, 224, 71, 0.12)';
  rawCtx.save();
  rawCtx.globalCompositeOperation = 'source-atop';
  const grad = rawCtx.createLinearGradient(0, bufSize * 0.78, 0, bufSize);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, tint);
  rawCtx.fillStyle = grad;
  rawCtx.fillRect(0, Math.round(bufSize * 0.76), bufSize, bufSize);
  rawCtx.restore();
}

export function applySpecularSweepPass(
  rawCtx: CanvasRenderingContext2D,
  bufSize: number,
  unit: Unit,
  timeMs: number
): void {
  if (unit.acted) return;
  const cycleMs = 2800;
  const offset = (unit.x * 370 + unit.y * 530) % cycleMs;
  const t = ((timeMs + offset) % cycleMs) / cycleMs;
  if (t < 0.2) {
    const p = t / 0.2;
    const sweepPos = -bufSize * 0.4 + p * bufSize * 1.8;
    rawCtx.save();
    rawCtx.globalCompositeOperation = 'source-atop';
    rawCtx.translate(sweepPos, 0);
    rawCtx.rotate(Math.PI / 6);
    const bandW = Math.max(4, Math.round(bufSize * 0.12));
    rawCtx.fillStyle =
      unit.type === 'battle_mage' || unit.type === 'hero_stormmage'
        ? 'rgba(232, 121, 249, 0.34)'
        : 'rgba(255, 255, 255, 0.32)';
    rawCtx.fillRect(0, -bufSize, bandW, bufSize * 3);
    rawCtx.restore();
  }
}

export function applyPixelSnapQuantize(
  rawCtx: CanvasRenderingContext2D,
  bufSize: number
): void {
  const img = rawCtx.getImageData(0, 0, bufSize, bufSize);
  const d = img.data;
  for (let i = 3; i < d.length; i += 4) {
    d[i] = d[i] >= 115 ? 255 : 0;
  }
  rawCtx.putImageData(img, 0, 0);
}
