import { createOathkeepersBastionState } from '@/data/maps/epilogueMaps';
import { HERO_DEFS } from '@/data/heroes';
import { TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import type { GameState, HeroId, Unit, UnitTypeId } from '@/engine/types';

export interface MissionChallengeFlags {
  forcedFog?: boolean;
  lowGold?: boolean;
  ironman?: boolean;
}

const WAVE_ROSTERS: UnitTypeId[][] = [
  ['swordsmen', 'swordsmen', 'pikemen', 'knights'],
  ['swordsmen', 'knights', 'knights', 'ballista'],
  ['pikemen', 'knights', 'battle_mage', 'gryphon_riders'],
  ['knights', 'war_golem', 'trebuchet', 'wind_drakes'],
  ['war_golem', 'battle_mage', 'dragon', 'knights', 'trebuchet'],
];

/**
 * Creates a fresh Citadel Defense (Endless Wave Survival) battle state.
 * Solaria defends Oathkeeper's Bastion against escalating Ironhold waves.
 */
export function createCitadelDefenseState(
  seed = 8600,
  solariaHeroId: HeroId = 'wren'
): GameState {
  const state = createOathkeepersBastionState(seed, true);
  state.players.solaria.heroId = solariaHeroId;
  state.players.solaria.gold = 6500;
  state.players.ironhold.gold = 2500;

  // Swap Solaria's hero unit to match the chosen hero
  const solHero = state.units.find((u) => u.owner === 'solaria' && u.heroId !== undefined);
  if (solHero) {
    solHero.heroId = solariaHeroId;
    solHero.type = HERO_DEFS[solariaHeroId].unitType;
  }

  // Remove Ironhold's Citadel capture win path so Solaria wins by surviving waves
  // (Ironhold still wins if it captures Solaria's Citadel or routs all Solaria units)
  state.log.push('Citadel Defense — Wave 1 approaching!');
  return state;
}

/**
 * Spawns the next escalating Ironhold wave along the eastern flank and awards
 * Solaria a wave-clear reinforcement gold bonus.
 */
export function spawnNextDefenseWave(
  state: GameState,
  wave: number
): { state: GameState; spawnedCount: number; bonusGold: number } {
  const next: GameState = structuredClone(state);
  const roster = WAVE_ROSTERS[Math.min(WAVE_ROSTERS.length - 1, Math.max(0, wave - 1))];
  const bonusGold = 2500 + wave * 400;
  next.players.solaria.gold += bonusGold;

  // Candidate spawn tiles on the eastern 3 columns
  const occupied = new Set(next.units.map((u) => `${u.x},${u.y}`));
  let spawnedCount = 0;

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
          id: `cd-w${wave}-${i}-${type}`,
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

  next.log.push(`Citadel Defense — Wave ${wave} arrived! (+${bonusGold}G defense stipend)`);
  return { state: next, spawnedCount, bonusGold };
}
