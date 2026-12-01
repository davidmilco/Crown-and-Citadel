import { UNIT_DEFS } from '@/data/units';
import type {
  GameState,
  MatchModifiers,
  RealmId,
  StartingGoldPreset,
  Unit,
  WeatherType,
} from '@/engine/types';

export const STARTING_GOLD_BONUS: Record<StartingGoldPreset, number> = {
  standard: 0,
  rich: 4000,
  blitz: 10000,
};

export const WEATHER_INFO: Record<
  WeatherType,
  { label: string; icon: string; summary: string }
> = {
  clear: {
    label: 'Clear Skies',
    icon: '☀',
    summary: 'Standard battlefield conditions with no weather penalties.',
  },
  rain: {
    label: 'Heavy Rain',
    icon: '🌧',
    summary: 'Cavalry & siege wheels −1 Move (min 2); indirect siege −10% Atk; Fog vision −1.',
  },
  stormy_seas: {
    label: 'Stormy Seas',
    icon: '🌊',
    summary: 'Naval ships −1 Move (min 2); Air units −10% Atk.',
  },
  alpine_gale: {
    label: 'Alpine Gale',
    icon: '💨',
    summary: 'Air units −1 Move (min 2); +5% Def in Woods, Mountains & Walls.',
  },
};

/**
 * Applies optional War Room match modifiers symmetrically to both realms
 * (honoring the Fair AI Guarantee).
 */
export function applyMatchModifiers(
  state: GameState,
  modifiers?: MatchModifiers
): GameState {
  if (!modifiers) return state;
  const bonus = STARTING_GOLD_BONUS[modifiers.startingGold ?? 'standard'] ?? 0;
  state.modifiers = {
    startingGold: modifiers.startingGold ?? 'standard',
    weather: modifiers.weather ?? 'clear',
    fogOfWar: Boolean(modifiers.fogOfWar),
  };
  if (bonus > 0) {
    state.players.solaria.gold += bonus;
    state.players.ironhold.gold += bonus;
  }
  return state;
}

/**
 * Computes vision range (in Manhattan tiles) for a unit under Fog of War.
 */
export function getUnitVisionRange(unit: Unit, state: GameState): number {
  const def = UNIT_DEFS[unit.type];
  let range =
    def.domain === 'air' || def.isHero || unit.type === 'outriders' ? 4 : 3;
  const tile = state.tiles[unit.y]?.[unit.x];
  if (tile && (tile.terrain === 'mountain' || tile.terrain === 'citadel')) {
    range += 1;
  }
  if (state.modifiers?.weather === 'rain') {
    range -= 1;
  }
  return Math.max(2, range);
}

/**
 * Computes the set of tile keys (`"x,y"`) visible to `realm` when Fog of War is active.
 * Returns `null` when Fog of War is disabled (meaning all tiles are visible).
 */
export function computeVisibleTiles(
  state: GameState,
  realm: RealmId
): Set<string> | null {
  if (!state.modifiers?.fogOfWar) return null;
  const visible = new Set<string>();

  const revealCircle = (cx: number, cy: number, radius: number) => {
    const minY = Math.max(0, cy - radius);
    const maxY = Math.min(state.height - 1, cy + radius);
    const minX = Math.max(0, cx - radius);
    const maxX = Math.min(state.width - 1, cx + radius);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (Math.abs(x - cx) + Math.abs(y - cy) <= radius) {
          visible.add(`${x},${y}`);
        }
      }
    }
  };

  // Owned properties provide a 2-tile watch radius
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      if (state.tiles[y][x].owner === realm) {
        revealCircle(x, y, 2);
      }
    }
  }

  // Friendly units provide vision according to unit type, elevation, and weather
  for (const unit of state.units) {
    if (unit.owner !== realm) continue;
    revealCircle(unit.x, unit.y, getUnitVisionRange(unit, state));
  }

  return visible;
}

/**
 * Returns whether `target` is visible to `viewerRealm` (honoring Fog of War
 * and the classic Woods ambush rule: enemies in Woods require an adjacent ally).
 */
export function isUnitVisibleToRealm(
  state: GameState,
  target: Unit,
  viewerRealm: RealmId,
  precomputedVisible?: Set<string> | null
): boolean {
  if (!state.modifiers?.fogOfWar) return true;
  if (target.owner === viewerRealm) return true;

  const tile = state.tiles[target.y]?.[target.x];
  if (tile?.terrain === 'woods') {
    // Hidden in Woods unless an allied unit is directly adjacent (distance <= 1)
    return state.units.some(
      (u) =>
        u.owner === viewerRealm &&
        Math.abs(u.x - target.x) + Math.abs(u.y - target.y) <= 1
    );
  }

  const vis = precomputedVisible ?? computeVisibleTiles(state, viewerRealm);
  return vis ? vis.has(`${target.x},${target.y}`) : true;
}
