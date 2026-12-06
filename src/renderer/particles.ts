import type { Coord, HeroId, RealmId, UnitTypeId, WeatherType } from '@/engine/types';
import type { BiomeId } from '@/renderer/biomes';
import { TILE_SIZE } from '@/renderer/constants';
import { getAccessibilitySettings } from '@/utils/accessibility';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

const particles: Particle[] = [];

let shakeTimeLeft = 0;
let shakeDuration = 0.2;
let shakeIntensity = 0;

export function triggerScreenShake(intensityPx = 4, durationSec = 0.22): void {
  if (getAccessibilitySettings().reducedMotion) return;
  if (intensityPx >= shakeIntensity || shakeTimeLeft <= 0) {
    shakeIntensity = intensityPx;
    shakeDuration = Math.max(0.05, durationSec);
    shakeTimeLeft = shakeDuration;
  }
}

export function getScreenShakeOffset(dtSec: number): { x: number; y: number } {
  if (shakeTimeLeft <= 0 || getAccessibilitySettings().reducedMotion) {
    shakeTimeLeft = 0;
    return { x: 0, y: 0 };
  }
  shakeTimeLeft = Math.max(0, shakeTimeLeft - dtSec);
  const decay = shakeTimeLeft / shakeDuration;
  const amp = shakeIntensity * decay;
  return {
    x: Math.round((Math.random() * 2 - 1) * amp),
    y: Math.round((Math.random() * 2 - 1) * amp),
  };
}

function pushParticle(p: Particle): void {
  if (getAccessibilitySettings().reducedMotion && particles.length > 36) {
    return;
  }
  if (particles.length > 360) {
    particles.shift();
  }
  particles.push(p);
}

export function spawnCombatSparks(
  coord: Coord,
  kind: 'steel' | 'arcane' | 'fire' | 'rubble'
): void {
  const cx = coord.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = coord.y * TILE_SIZE + TILE_SIZE / 2;
  const palettes: Record<typeof kind, string[]> = {
    steel: ['#fef08a', '#facc15', '#ffffff', '#fb923c'],
    arcane: ['#38bdf8', '#e0f2fe', '#a855f7', '#818cf8'],
    fire: ['#f97316', '#ef4444', '#facc15', '#fef08a'],
    rubble: ['#94a3b8', '#64748b', '#cbd5e1', '#78350f'],
  };
  const colors = palettes[kind];
  const count = kind === 'fire' ? 22 : 16;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 35 + Math.random() * 95;
    pushParticle({
      x: cx + (Math.random() - 0.5) * 10,
      y: cy + (Math.random() - 0.5) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (kind === 'rubble' ? 35 : 10),
      size: kind === 'rubble' ? 4 + Math.random() * 3 : 3 + Math.random() * 2.5,
      color: colors[i % colors.length],
      life: 0,
      maxLife: 0.35 + Math.random() * 0.32,
      gravity: kind === 'rubble' ? 180 : 45,
    });
  }
}

export function spawnExplosion(coord: Coord): void {
  const cx = coord.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = coord.y * TILE_SIZE + TILE_SIZE / 2;
  const colors = ['#f97316', '#ef4444', '#facc15', '#cbd5e1', '#475569'];

  for (let i = 0; i < 28; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 25 + Math.random() * 115;
    pushParticle({
      x: cx + (Math.random() - 0.5) * 8,
      y: cy + (Math.random() - 0.5) * 8,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 24,
      size: 4 + Math.random() * 4,
      color: colors[i % colors.length],
      life: 0,
      maxLife: 0.48 + Math.random() * 0.42,
      gravity: 75,
    });
  }
}

interface ShockwaveRing {
  cx: number;
  cy: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  primary: string;
  secondary: string;
}

const shockwaves: ShockwaveRing[] = [];

const HERO_FX_PALETTES: Record<HeroId, { primary: string; secondary: string; sparks: string[] }> = {
  wren: { primary: '#facc15', secondary: '#ffffff', sparks: ['#fde047', '#facc15', '#ffffff', '#fef08a'] },
  percy: { primary: '#38bdf8', secondary: '#e0f2fe', sparks: ['#38bdf8', '#7dd3fc', '#e0f2fe', '#facc15'] },
  mona: { primary: '#a855f7', secondary: '#fde047', sparks: ['#c084fc', '#a855f7', '#fde047', '#38bdf8'] },
  tilly: { primary: '#60a5fa', secondary: '#fde047', sparks: ['#60a5fa', '#38bdf8', '#fde047', '#ffffff'] },
  garrick: { primary: '#ef4444', secondary: '#facc15', sparks: ['#ef4444', '#f87171', '#facc15', '#cbd5e1'] },
  vespera: { primary: '#a855f7', secondary: '#f472b6', sparks: ['#a855f7', '#e879f9', '#38bdf8', '#ffffff'] },
  kael: { primary: '#f97316', secondary: '#facc15', sparks: ['#f97316', '#fb923c', '#facc15', '#94a3b8'] },
  malakor: { primary: '#dc2626', secondary: '#a855f7', sparks: ['#dc2626', '#ef4444', '#a855f7', '#0f172a'] },
};

export function spawnHeroPowerShockwave(origin: Coord, heroId: HeroId): void {
  const pal = HERO_FX_PALETTES[heroId];
  shockwaves.push({
    cx: origin.x * TILE_SIZE + TILE_SIZE / 2,
    cy: origin.y * TILE_SIZE + TILE_SIZE / 2,
    maxRadius: TILE_SIZE * 9.5,
    life: 0,
    maxLife: 0.92,
    primary: pal.primary,
    secondary: pal.secondary,
  });
}

export function spawnHeroPowerBurst(coords: Coord[], heroId?: HeroId): void {
  const colors = heroId
    ? HERO_FX_PALETTES[heroId].sparks
    : ['#fde047', '#facc15', '#ffffff', '#38bdf8'];
  for (const c of coords) {
    const cx = c.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = c.y * TILE_SIZE + TILE_SIZE / 2;
    for (let i = 0; i < 14; i++) {
      pushParticle({
        x: cx + (Math.random() - 0.5) * 28,
        y: cy + (Math.random() - 0.5) * 22,
        vx: (Math.random() - 0.5) * 22,
        vy: -35 - Math.random() * 65,
        size: 3 + Math.random() * 3,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        gravity: -15,
      });
    }
  }
}

export function spawnCaptureConfetti(coord: Coord, realm: RealmId): void {
  const cx = coord.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = coord.y * TILE_SIZE + 14;
  const colors =
    realm === 'solaria'
      ? ['#3b82f6', '#60a5fa', '#facc15', '#ffffff']
      : ['#ef4444', '#f87171', '#facc15', '#cbd5e1'];

  for (let i = 0; i < 20; i++) {
    const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
    const speed = 40 + Math.random() * 80;
    pushParticle({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 3.5,
      color: colors[i % colors.length],
      life: 0,
      maxLife: 0.55 + Math.random() * 0.4,
      gravity: 120,
    });
  }
}

type ProjectileKind = 'bolt' | 'boulder' | 'arcane' | 'radiant' | 'flame' | 'slash';

interface ProjectileFx {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  kind: ProjectileKind;
  life: number;
  maxLife: number;
  arcHeight: number;
  trailTimer: number;
}

const projectiles: ProjectileFx[] = [];

function resolveProjectileKind(unitType: UnitTypeId): ProjectileKind {
  if (unitType === 'ballista' || unitType === 'war_galley') return 'bolt';
  if (unitType === 'trebuchet' || unitType === 'galleon') return 'boulder';
  if (unitType === 'battle_mage' || unitType === 'hero_stormmage') return 'arcane';
  if (unitType === 'sun_cleric') return 'radiant';
  if (unitType === 'dragon' || unitType === 'wind_drakes') return 'flame';
  return 'slash';
}

export function spawnAttackProjectile(
  from: Coord,
  to: Coord,
  unitType: UnitTypeId
): void {
  const fromX = from.x * TILE_SIZE + TILE_SIZE / 2;
  const fromY = from.y * TILE_SIZE + TILE_SIZE / 2;
  const toX = to.x * TILE_SIZE + TILE_SIZE / 2;
  const toY = to.y * TILE_SIZE + TILE_SIZE / 2;
  const kind = resolveProjectileKind(unitType);
  const distTiles = Math.hypot(to.x - from.x, to.y - from.y);

  const maxLife =
    kind === 'slash'
      ? 0.24
      : kind === 'boulder'
        ? Math.min(0.46, 0.24 + distTiles * 0.045)
        : Math.min(0.36, 0.16 + distTiles * 0.04);

  const arcHeight =
    kind === 'boulder'
      ? Math.max(26, distTiles * 16)
      : kind === 'bolt'
        ? Math.max(12, distTiles * 7)
        : kind === 'flame'
          ? 6
          : 0;

  projectiles.push({
    fromX,
    fromY,
    toX,
    toY,
    kind,
    life: 0,
    maxLife,
    arcHeight,
    trailTimer: 0,
  });
}

export function spawnHealRing(coord: Coord): void {
  const cx = coord.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = coord.y * TILE_SIZE + TILE_SIZE / 2;
  shockwaves.push({
    cx,
    cy,
    maxRadius: TILE_SIZE * 0.92,
    life: 0,
    maxLife: 0.56,
    primary: '#4ade80',
    secondary: '#fef08a',
  });
  for (let i = 0; i < 14; i++) {
    pushParticle({
      x: cx + (Math.random() - 0.5) * 26,
      y: cy + 8 + (Math.random() - 0.5) * 14,
      vx: (Math.random() - 0.5) * 16,
      vy: -36 - Math.random() * 44,
      size: 3 + Math.random() * 2,
      color: i % 2 === 0 ? '#4ade80' : '#fef08a',
      life: 0,
      maxLife: 0.48 + Math.random() * 0.3,
      gravity: -18,
    });
  }
}

export function spawnGoldBurst(coord: Coord): void {
  const cx = coord.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = coord.y * TILE_SIZE + TILE_SIZE / 2;
  shockwaves.push({
    cx,
    cy,
    maxRadius: TILE_SIZE * 0.85,
    life: 0,
    maxLife: 0.48,
    primary: '#facc15',
    secondary: '#fef9c3',
  });
  const colors = ['#facc15', '#fde047', '#f59e0b', '#fef9c3'];
  for (let i = 0; i < 20; i++) {
    const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
    const speed = 45 + Math.random() * 75;
    pushParticle({
      x: cx + (Math.random() - 0.5) * 8,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 18,
      size: 3.5 + Math.random() * 2,
      color: colors[i % colors.length],
      life: 0,
      maxLife: 0.55 + Math.random() * 0.35,
      gravity: 165,
    });
  }
}

export function spawnCapturePulse(coord: Coord, realm: RealmId): void {
  const cx = coord.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = coord.y * TILE_SIZE + TILE_SIZE / 2;
  const primary = realm === 'solaria' ? '#60a5fa' : '#f87171';
  shockwaves.push({
    cx,
    cy,
    maxRadius: TILE_SIZE * 0.78,
    life: 0,
    maxLife: 0.44,
    primary,
    secondary: '#fde047',
  });
  for (let i = 0; i < 10; i++) {
    pushParticle({
      x: cx + (Math.random() - 0.5) * 20,
      y: cy + 6,
      vx: (Math.random() - 0.5) * 22,
      vy: -30 - Math.random() * 40,
      size: 3,
      color: i % 3 === 0 ? '#fde047' : primary,
      life: 0,
      maxLife: 0.4 + Math.random() * 0.25,
      gravity: 25,
    });
  }
}

export function updateAndRenderParticles(
  ctx: CanvasRenderingContext2D,
  dtSec: number
): void {
  // Animated battlefield attack projectiles & directional melee slashes
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.life += dtSec;
    if (pr.life >= pr.maxLife) {
      projectiles.splice(i, 1);
      continue;
    }
    const t = pr.life / pr.maxLife;
    const x = pr.fromX + (pr.toX - pr.fromX) * t;
    const y = pr.fromY + (pr.toY - pr.fromY) * t - Math.sin(t * Math.PI) * pr.arcHeight;
    const angle = Math.atan2(pr.toY - pr.fromY, pr.toX - pr.fromX);

    ctx.save();
    if (pr.kind === 'slash') {
      // Crisp directional steel slash arc across target tile
      const alpha = Math.sin(t * Math.PI);
      ctx.translate(pr.toX, pr.toY);
      ctx.rotate(angle);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-4, 0, 18, -Math.PI * 0.48 + t * 0.45, Math.PI * 0.48 + t * 0.45);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-2, 0, 14, -Math.PI * 0.4 + t * 0.45, Math.PI * 0.4 + t * 0.45);
      ctx.stroke();
    } else if (pr.kind === 'bolt') {
      const prevT = Math.max(0, t - 0.14);
      const px = pr.fromX + (pr.toX - pr.fromX) * prevT;
      const py = pr.fromY + (pr.toY - pr.fromY) * prevT - Math.sin(prevT * Math.PI) * pr.arcHeight;
      const segAngle = Math.atan2(y - py, x - px);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.translate(x, y);
      ctx.rotate(segAngle);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-7, -1.5, 14, 3);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(3, -3.5);
      ctx.lineTo(3, 3.5);
      ctx.closePath();
      ctx.fill();
    } else if (pr.kind === 'boulder') {
      pr.trailTimer += dtSec;
      if (pr.trailTimer >= 0.03) {
        pr.trailTimer = 0;
        pushParticle({
          x,
          y,
          vx: (Math.random() - 0.5) * 14,
          vy: -8 - Math.random() * 12,
          size: 4,
          color: Math.random() > 0.45 ? '#94a3b8' : '#fb923c',
          life: 0,
          maxLife: 0.24,
          gravity: -10,
        });
      }
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (pr.kind === 'arcane' || pr.kind === 'radiant') {
      const core = pr.kind === 'arcane' ? '#38bdf8' : '#fde047';
      const glow = pr.kind === 'arcane' ? '#a855f7' : '#ffffff';
      pr.trailTimer += dtSec;
      if (pr.trailTimer >= 0.025) {
        pr.trailTimer = 0;
        pushParticle({
          x,
          y,
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 18,
          size: 3,
          color: Math.random() > 0.5 ? core : glow,
          life: 0,
          maxLife: 0.22,
          gravity: 0,
        });
      }
      ctx.fillStyle = glow;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.kind === 'flame') {
      pr.trailTimer += dtSec;
      if (pr.trailTimer >= 0.02) {
        pr.trailTimer = 0;
        for (let k = 0; k < 2; k++) {
          pushParticle({
            x: x + (Math.random() - 0.5) * 10,
            y: y + (Math.random() - 0.5) * 10,
            vx: Math.cos(angle) * 35 + (Math.random() - 0.5) * 28,
            vy: Math.sin(angle) * 35 + (Math.random() - 0.5) * 28,
            size: 4 + Math.random() * 3,
            color: k === 0 ? '#f97316' : '#facc15',
            life: 0,
            maxLife: 0.22,
            gravity: -15,
          });
        }
      }
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x, y, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  // Expanding elemental Hero Power shockwave rings
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.life += dtSec;
    if (sw.life >= sw.maxLife) {
      shockwaves.splice(i, 1);
      continue;
    }
    const t = sw.life / sw.maxLife;
    const ease = 1 - Math.pow(1 - t, 2.2);
    const r = 18 + ease * sw.maxRadius;
    const alpha = Math.max(0, (1 - t) * 0.85);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = sw.primary;
    ctx.lineWidth = Math.max(2, 10 * (1 - t));
    ctx.beginPath();
    ctx.arc(sw.cx, sw.cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = alpha * 0.7;
    ctx.strokeStyle = sw.secondary;
    ctx.lineWidth = Math.max(1.5, 5 * (1 - t));
    ctx.beginPath();
    ctx.arc(sw.cx, sw.cy, Math.max(8, r - 20), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dtSec;
    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
      continue;
    }
    p.vy += p.gravity * dtSec;
    p.x += p.vx * dtSec;
    p.y += p.vy * dtSec;

    const alpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), Math.round(p.size), Math.round(p.size));
    ctx.restore();
  }
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  phase: number;
}

let ambientBiome: BiomeId | null = null;
let ambientMotes: AmbientMote[] = [];

function spawnAmbientMote(
  biome: BiomeId,
  viewWidth: number,
  viewHeight: number,
  randomY: boolean
): AmbientMote {
  const x = Math.random() * Math.max(1, viewWidth);
  const y = randomY
    ? Math.random() * Math.max(1, viewHeight)
    : biome === 'cinder' || biome === 'obsidian'
      ? viewHeight + 6
      : -6;

  if (biome === 'alpine') {
    return {
      x,
      y,
      vx: 10 + Math.random() * 14,
      vy: 24 + Math.random() * 24,
      size: Math.random() > 0.55 ? 3 : 2,
      alpha: 0.42 + Math.random() * 0.35,
      color: Math.random() > 0.35 ? '#f8fafc' : '#bae6fd',
      phase: Math.random() * Math.PI * 2,
    };
  }
  if (biome === 'cinder') {
    return {
      x,
      y,
      vx: -6 + Math.random() * 18,
      vy: -(20 + Math.random() * 26),
      size: Math.random() > 0.5 ? 3 : 2,
      alpha: 0.45 + Math.random() * 0.4,
      color: Math.random() > 0.4 ? '#fb923c' : '#facc15',
      phase: Math.random() * Math.PI * 2,
    };
  }
  if (biome === 'obsidian') {
    return {
      x,
      y,
      vx: -10 + Math.random() * 16,
      vy: -(12 + Math.random() * 16),
      size: Math.random() > 0.6 ? 3 : 2,
      alpha: 0.32 + Math.random() * 0.32,
      color: Math.random() > 0.45 ? '#a855f7' : '#94a3b8',
      phase: Math.random() * Math.PI * 2,
    };
  }
  if (biome === 'archipelago') {
    return {
      x,
      y,
      vx: 16 + Math.random() * 18,
      vy: 4 + Math.random() * 10,
      size: 2,
      alpha: 0.28 + Math.random() * 0.25,
      color: Math.random() > 0.4 ? '#e0f2fe' : '#7dd3fc',
      phase: Math.random() * Math.PI * 2,
    };
  }
  // solaria: sunlit golden pollen motes
  return {
    x,
    y,
    vx: 8 + Math.random() * 10,
    vy: 6 + Math.random() * 8,
    size: 2,
    alpha: 0.26 + Math.random() * 0.26,
    color: Math.random() > 0.35 ? '#fef08a' : '#ffffff',
    phase: Math.random() * Math.PI * 2,
  };
}

export function updateAndRenderBiomeAtmosphere(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  viewWidth: number,
  viewHeight: number,
  dtSec: number
): void {
  const targetCount = biome === 'alpine' ? 36 : biome === 'cinder' ? 28 : 22;
  if (ambientBiome !== biome || ambientMotes.length !== targetCount) {
    ambientBiome = biome;
    ambientMotes = Array.from({ length: targetCount }, () =>
      spawnAmbientMote(biome, viewWidth, viewHeight, true)
    );
  }

  ctx.save();
  for (let i = 0; i < ambientMotes.length; i++) {
    const m = ambientMotes[i];
    m.phase += dtSec * 2.2;
    m.x += (m.vx + Math.sin(m.phase) * 7) * dtSec;
    m.y += m.vy * dtSec;

    if (m.x > viewWidth + 10) m.x = -6;
    if (m.x < -10) m.x = viewWidth + 6;
    if (m.y > viewHeight + 10) {
      ambientMotes[i] = spawnAmbientMote(biome, viewWidth, viewHeight, false);
      continue;
    }
    if (m.y < -10) {
      ambientMotes[i] = spawnAmbientMote(biome, viewWidth, viewHeight, false);
      continue;
    }

    const flicker = 0.72 + Math.sin(m.phase * 1.4) * 0.28;
    ctx.globalAlpha = m.alpha * flicker;
    ctx.fillStyle = m.color;
    ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
  }
  ctx.restore();
}

interface WeatherDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
}

let activeWeatherType: WeatherType | null = null;
let weatherDrops: WeatherDrop[] = [];

function spawnWeatherDrop(
  weather: Exclude<WeatherType, 'clear'>,
  viewWidth: number,
  viewHeight: number,
  randomY: boolean
): WeatherDrop {
  const x = Math.random() * Math.max(1, viewWidth + 120) - 60;
  const y = randomY ? Math.random() * Math.max(1, viewHeight) : -20;
  if (weather === 'rain') {
    return {
      x,
      y,
      vx: -95 - Math.random() * 45,
      vy: 420 + Math.random() * 140,
      len: 12 + Math.random() * 8,
      alpha: 0.28 + Math.random() * 0.24,
    };
  }
  if (weather === 'stormy_seas') {
    return {
      x,
      y,
      vx: -210 - Math.random() * 90,
      vy: 260 + Math.random() * 120,
      len: 14 + Math.random() * 10,
      alpha: 0.24 + Math.random() * 0.22,
    };
  }
  // alpine_gale: driving horizontal snow & wind ribbons
  return {
    x: randomY ? Math.random() * Math.max(1, viewWidth) : viewWidth + 20,
    y: Math.random() * Math.max(1, viewHeight),
    vx: -260 - Math.random() * 120,
    vy: 55 + Math.random() * 45,
    len: 16 + Math.random() * 14,
    alpha: 0.3 + Math.random() * 0.25,
  };
}

/**
 * Renders live screen-space weather streaks & atmospheric tint when
 * War Room Weather modifiers (Heavy Rain, Stormy Seas, Alpine Gale) are active.
 */
export function updateAndRenderWeatherOverlay(
  ctx: CanvasRenderingContext2D,
  weather: WeatherType | undefined,
  viewWidth: number,
  viewHeight: number,
  dtSec: number
): void {
  if (!weather || weather === 'clear') {
    if (activeWeatherType !== null) {
      activeWeatherType = null;
      weatherDrops = [];
    }
    return;
  }

  const targetCount = weather === 'rain' ? 76 : weather === 'stormy_seas' ? 60 : 54;
  if (activeWeatherType !== weather || weatherDrops.length !== targetCount) {
    activeWeatherType = weather;
    weatherDrops = Array.from({ length: targetCount }, () =>
      spawnWeatherDrop(weather, viewWidth, viewHeight, true)
    );
  }

  ctx.save();
  // Subtle atmospheric weather wash
  ctx.fillStyle =
    weather === 'rain'
      ? 'rgba(15, 30, 62, 0.14)'
      : weather === 'stormy_seas'
        ? 'rgba(8, 47, 73, 0.16)'
        : 'rgba(203, 213, 225, 0.10)';
  ctx.fillRect(0, 0, viewWidth, viewHeight);

  ctx.strokeStyle =
    weather === 'rain'
      ? '#bae6fd'
      : weather === 'stormy_seas'
        ? '#7dd3fc'
        : '#f8fafc';
  ctx.lineWidth = weather === 'alpine_gale' ? 1.8 : 1.3;
  ctx.lineCap = 'round';

  for (let i = 0; i < weatherDrops.length; i++) {
    const d = weatherDrops[i];
    d.x += d.vx * dtSec;
    d.y += d.vy * dtSec;

    if (d.y > viewHeight + 24 || d.x < -80) {
      weatherDrops[i] = spawnWeatherDrop(weather, viewWidth, viewHeight, false);
      continue;
    }

    const mag = Math.hypot(d.vx, d.vy) || 1;
    const dx = (d.vx / mag) * d.len;
    const dy = (d.vy / mag) * d.len;
    ctx.globalAlpha = d.alpha;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x + dx, d.y + dy);
    ctx.stroke();
  }
  ctx.restore();
}
