import type { Coord, HeroId, RealmId } from '@/engine/types';
import type { BiomeId } from '@/renderer/biomes';
import { TILE_SIZE } from '@/renderer/pixelRenderer';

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

function pushParticle(p: Particle): void {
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

export function updateAndRenderParticles(
  ctx: CanvasRenderingContext2D,
  dtSec: number
): void {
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
