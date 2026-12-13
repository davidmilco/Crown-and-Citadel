import {
  createHorizonStraitsState,
  createOathkeepersBastionState,
  createSunlitArchiveState,
} from '@/data/maps/epilogueMaps';
import { HERO_DEFS } from '@/data/heroes';
import { TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import type { GameState, HeroId, Unit, UnitTypeId } from '@/engine/types';

export interface MissionChallengeFlags {
  forcedFog?: boolean;
  lowGold?: boolean;
  ironman?: boolean;
}

export type DefenseFortressId =
  | 'oathkeepers_bastion'
  | 'horizon_straits'
  | 'sunlit_archive';

export interface DefenseFortressDef {
  id: DefenseFortressId;
  name: string;
  tag: string;
  description: string;
}

export const DEFENSE_FORTRESSES: DefenseFortressDef[] = [
  {
    id: 'oathkeepers_bastion',
    name: 'Oathkeeper’s Bastion',
    tag: 'Land Keep',
    description: 'Classic twin-gate stone fortress behind a river moat.',
  },
  {
    id: 'horizon_straits',
    name: 'Horizon Bastion',
    tag: 'Naval & Air',
    description: 'Coastal island citadel under amphibious & aerial assault.',
  },
  {
    id: 'sunlit_archive',
    name: 'Arcane Sanctum',
    tag: 'Waygates & Bogs',
    description: 'Shrine valley with Paired Waygates and Cursed Bog flanks.',
  },
];

export type DefenseBoonId =
  | 'war_chest'
  | 'cleric_reinforcement'
  | 'knight_reinforcement'
  | 'field_repair'
  | 'valor_surge'
  | 'veteran_drill';

export interface DefenseBoonDef {
  id: DefenseBoonId;
  icon: string;
  name: string;
  description: string;
}

export const DEFENSE_BOONS: Record<DefenseBoonId, DefenseBoonDef> = {
  war_chest: {
    id: 'war_chest',
    icon: '🪙',
    name: 'Royal War Chest',
    description: 'Gain +2,500G immediately to recruit reinforcements.',
  },
  cleric_reinforcement: {
    id: 'cleric_reinforcement',
    icon: '✨',
    name: 'Sun Cleric Vanguard',
    description: 'Deploy a fresh Sun Cleric beside your Citadel.',
  },
  knight_reinforcement: {
    id: 'knight_reinforcement',
    icon: '🐎',
    name: 'Veteran Knights',
    description: 'Deploy a ★ Veteran Knight squadron beside your Citadel.',
  },
  field_repair: {
    id: 'field_repair',
    icon: '💚',
    name: 'Field Medic Surge',
    description: 'Restore +30 HP to every allied unit on the battlefield.',
  },
  valor_surge: {
    id: 'valor_surge',
    icon: '⚡',
    name: 'Royal Banner Surge',
    description: 'Gain +45 Valor charge immediately for your Hero Power.',
  },
  veteran_drill: {
    id: 'veteran_drill',
    icon: '★',
    name: 'Veteran Drill',
    description: 'Promote up to 2 allied units to ★ Veteran (+10% Atk/Def).',
  },
};

export const DEFENSE_BOON_LIST: DefenseBoonDef[] = Object.values(DEFENSE_BOONS);

const BOSS_ROTATION: HeroId[] = ['garrick', 'vespera', 'kael', 'malakor'];

const WAVE_ROSTERS: UnitTypeId[][] = [
  ['swordsmen', 'swordsmen', 'pikemen', 'knights'],
  ['swordsmen', 'knights', 'knights', 'ballista'],
  ['pikemen', 'knights', 'battle_mage', 'gryphon_riders'],
  ['knights', 'war_golem', 'trebuchet', 'wind_drakes'],
  ['war_golem', 'battle_mage', 'dragon', 'knights', 'trebuchet'],
];

/**
 * Picks 3 distinct Tactical Boons deterministically for a given wave & seed.
 */
export function rollDefenseBoonChoices(wave: number, seed: number): DefenseBoonDef[] {
  const pool = [...DEFENSE_BOON_LIST];
  const chosen: DefenseBoonDef[] = [];
  let cursor = Math.abs(seed ^ (wave * 2654435761)) >>> 0;
  while (chosen.length < 3 && pool.length > 0) {
    cursor = (cursor * 1664525 + 1013904223) >>> 0;
    const idx = cursor % pool.length;
    chosen.push(pool.splice(idx, 1)[0]);
  }
  return chosen;
}

function findSpawnTileNear(
  state: GameState,
  originX: number,
  originY: number,
  type: UnitTypeId
): { x: number; y: number } | null {
  const moveType = UNIT_DEFS[type].moveType;
  const occupied = new Set(state.units.map((u) => `${u.x},${u.y}`));
  for (let radius = 1; radius <= 5; radius++) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (Math.abs(dx) + Math.abs(dy) !== radius) continue;
        const x = originX + dx;
        const y = originY + dy;
        if (x < 0 || y < 0 || x >= state.width || y >= state.height) continue;
        if (occupied.has(`${x},${y}`)) continue;
        if (TERRAIN_DEFS[state.tiles[y][x].terrain].moveCost[moveType] !== null) {
          return { x, y };
        }
      }
    }
  }
  return null;
}

/**
 * Applies a chosen between-wave Tactical Boon to the current Citadel Defense state.
 */
export function applyDefenseBoon(state: GameState, boonId: DefenseBoonId): GameState {
  const next: GameState = structuredClone(state);
  let citadelX = 1;
  let citadelY = Math.floor(next.height / 2);
  for (let y = 0; y < next.height; y++) {
    for (let x = 0; x < next.width; x++) {
      if (next.tiles[y][x].terrain === 'citadel' && next.tiles[y][x].owner === 'solaria') {
        citadelX = x;
        citadelY = y;
      }
    }
  }

  if (boonId === 'war_chest') {
    next.players.solaria.gold += 2500;
  } else if (boonId === 'valor_surge') {
    next.players.solaria.valor = Math.min(100, next.players.solaria.valor + 45);
  } else if (boonId === 'field_repair') {
    for (const u of next.units) {
      if (u.owner === 'solaria') {
        const maxHp = u.tandemPartnerHeroId ? 200 : 100;
        u.hp = Math.min(maxHp, u.hp + 30);
      }
    }
  } else if (boonId === 'veteran_drill') {
    let promoted = 0;
    for (const u of next.units) {
      if (u.owner === 'solaria' && !u.veteran && promoted < 2) {
        u.veteran = true;
        promoted += 1;
      }
    }
  } else if (boonId === 'cleric_reinforcement' || boonId === 'knight_reinforcement') {
    const unitType: UnitTypeId = boonId === 'cleric_reinforcement' ? 'sun_cleric' : 'knights';
    const spot = findSpawnTileNear(next, citadelX, citadelY, unitType);
    if (spot) {
      next.units.push({
        id: `cd-boon-${next.nextUnitSeq++}`,
        type: unitType,
        owner: 'solaria',
        x: spot.x,
        y: spot.y,
        hp: 100,
        acted: false,
        veteran: boonId === 'knight_reinforcement',
      });
    } else {
      next.players.solaria.gold += 2000;
    }
  }

  next.log.push(`Citadel Defense Boon claimed: ${DEFENSE_BOONS[boonId].name}!`);
  return next;
}

/**
 * Creates a fresh Citadel Defense 2.0 (Endless Wave Survival) battle state
 * on one of 3 selectable fortresses.
 */
export function createCitadelDefenseState(
  seed = 8600,
  solariaHeroId: HeroId = 'wren',
  fortressId: DefenseFortressId = 'oathkeepers_bastion'
): GameState {
  const state =
    fortressId === 'horizon_straits'
      ? createHorizonStraitsState(seed, true)
      : fortressId === 'sunlit_archive'
        ? createSunlitArchiveState(seed, true)
        : createOathkeepersBastionState(seed, true);

  state.players.solaria.heroId = solariaHeroId;
  state.players.solaria.gold = 6500;
  state.players.ironhold.gold = 2500;

  const solHero = state.units.find((u) => u.owner === 'solaria' && u.heroId !== undefined);
  if (solHero) {
    solHero.heroId = solariaHeroId;
    solHero.type = HERO_DEFS[solariaHeroId].unitType;
  }

  state.log.push('Citadel Defense 2.0 — Wave 1 approaching!');
  return state;
}

/**
 * Spawns the next escalating Ironhold wave along the eastern flank and awards
 * Solaria a wave-clear reinforcement gold bonus.
 * Every 5th wave is a Boss Wave led by Garrick, Vespera, Kael, or Malakor!
 */
export function spawnNextDefenseWave(
  state: GameState,
  wave: number
): { state: GameState; spawnedCount: number; bonusGold: number; bossHeroId: HeroId | null } {
  const next: GameState = structuredClone(state);
  const roster = [...WAVE_ROSTERS[Math.min(WAVE_ROSTERS.length - 1, Math.max(0, wave - 1))]];
  const bonusGold = 2500 + wave * 400;
  next.players.solaria.gold += bonusGold;

  const isBossWave = wave > 0 && wave % 5 === 0;
  const bossHeroId: HeroId | null = isBossWave
    ? BOSS_ROTATION[(Math.floor(wave / 5) - 1) % BOSS_ROTATION.length]
    : null;

  const occupied = new Set(next.units.map((u) => `${u.x},${u.y}`));
  let spawnedCount = 0;

  // Spawn Boss Hero first on Boss Waves
  if (bossHeroId) {
    const bossType = HERO_DEFS[bossHeroId].unitType;
    const bossMove = UNIT_DEFS[bossType].moveType;
    let bossPlaced = false;
    for (let x = next.width - 1; x >= next.width - 4 && !bossPlaced; x--) {
      for (let y = 1; y < next.height - 1 && !bossPlaced; y++) {
        const key = `${x},${y}`;
        if (occupied.has(key)) continue;
        if (TERRAIN_DEFS[next.tiles[y][x].terrain].moveCost[bossMove] === null) continue;
        next.players.ironhold.heroId = bossHeroId;
        next.units.push({
          id: `cd-boss-w${wave}-${bossHeroId}`,
          type: bossType,
          owner: 'ironhold',
          heroId: bossHeroId,
          x,
          y,
          hp: 100,
          acted: false,
          veteran: true,
        });
        occupied.add(key);
        spawnedCount += 1;
        bossPlaced = true;
      }
    }
  }

  for (let i = 0; i < roster.length; i++) {
    const type = roster[i];
    const moveType = UNIT_DEFS[type].moveType;
    let placed = false;

    for (let x = next.width - 1; x >= next.width - 4 && !placed; x--) {
      for (let y = 1; y < next.height - 1 && !placed; y++) {
        const key = `${x},${y}`;
        if (occupied.has(key)) continue;
        const tile = next.tiles[y][x];
        if (TERRAIN_DEFS[tile.terrain].moveCost[moveType] === null) continue;
        const unit: Unit = {
          id: `cd-w${wave}-${i}-${type}-${next.nextUnitSeq++}`,
          type,
          owner: 'ironhold',
          x,
          y,
          hp: 100,
          acted: false,
          veteran: wave >= 4 && i === 0,
        };
        next.units.push(unit);
        occupied.add(key);
        spawnedCount += 1;
        placed = true;
      }
    }
  }

  next.log.push(
    bossHeroId
      ? `BOSS WAVE ${wave} — ${HERO_DEFS[bossHeroId].name} leads the assault! (+${bonusGold}G)`
      : `Citadel Defense — Wave ${wave} arrived! (+${bonusGold}G defense stipend)`
  );
  return { state: next, spawnedCount, bonusGold, bossHeroId };
}
