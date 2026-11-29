import { TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import { getUnitAt } from '@/engine/pathfinding';
import type { Coord, GameAction, GameState, RealmId, UnitDomain, UnitTypeId } from '@/engine/types';
import type { AiProfile } from '@/ai/profiles';

/**
 * Strategic Recruitment Planner:
 * - Ensures healthy capturer (Swordsmen/Pikemen) counts.
 * - For Tactician / Grandmaster (`useCounterRecruit`), inspects enemy army composition
 *   to recruit direct hard counters (e.g., Battle Mages & Wind Drakes vs. Dragons/Gryphons,
 *   Pikemen/War Golems vs. Knights, Trebuchets vs. intact Castle Gates).
 */
export function chooseRecruitmentAction(
  state: GameState,
  realm: RealmId,
  profile: AiProfile
): GameAction | null {
  const player = state.players[realm];
  const freeProducers: Array<{ coord: Coord; domain: UnitDomain }> = [];

  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      const tile = state.tiles[y][x];
      const domain = TERRAIN_DEFS[tile.terrain].recruitsDomain;
      if (domain && tile.owner === realm && !getUnitAt(state, x, y)) {
        freeProducers.push({ coord: { x, y }, domain });
      }
    }
  }

  if (freeProducers.length === 0 || player.gold < 1000) return null;

  const allies = state.units.filter((u) => u.owner === realm);
  const enemies = state.units.filter((u) => u.owner !== realm);

  const capturers = allies.filter((u) => UNIT_DEFS[u.type].canCapture && !u.heroId).length;
  const enemyAir = enemies.filter((u) => UNIT_DEFS[u.type].domain === 'air').length;
  const enemyHeavy = enemies.filter(
    (u) => u.type === 'knights' || u.type === 'war_golem' || u.type === 'hero_paladin'
  ).length;
  const enemyNaval = enemies.filter((u) => UNIT_DEFS[u.type].domain === 'naval').length;
  const alliedAntiAir = allies.filter(
    (u) => u.type === 'battle_mage' || u.type === 'wind_drakes' || u.type === 'war_galley'
  ).length;
  const hasEnemyGates = state.tiles.some((row) =>
    row.some((t) => t.terrain === 'gate' && t.owner && t.owner !== realm)
  );

  // Prioritize Air/Naval recruitment when rich and counters are needed
  for (const prod of freeProducers) {
    if (prod.domain === 'air') {
      if (profile.useCounterRecruit && enemyAir >= 2 && alliedAntiAir < enemyAir && player.gold >= 20000) {
        return { type: 'RECRUIT', barracksCoord: prod.coord, unitType: 'wind_drakes' };
      }
      if (player.gold >= 22000) {
        return { type: 'RECRUIT', barracksCoord: prod.coord, unitType: 'dragon' };
      }
      if (player.gold >= 9000) {
        return { type: 'RECRUIT', barracksCoord: prod.coord, unitType: 'gryphon_riders' };
      }
    }

    if (prod.domain === 'naval') {
      if (player.gold >= 28000) {
        return { type: 'RECRUIT', barracksCoord: prod.coord, unitType: 'galleon' };
      }
      if ((enemyAir > 0 || enemyNaval > 0) && player.gold >= 18000) {
        return { type: 'RECRUIT', barracksCoord: prod.coord, unitType: 'war_galley' };
      }
    }
  }

  // Land Barracks recruitment
  const landBarracks = freeProducers.find((p) => p.domain === 'land');
  if (!landBarracks) return null;

  let pick: UnitTypeId = 'swordsmen';

  if (capturers < 2) {
    pick = player.gold >= 3000 && enemyHeavy >= 2 ? 'pikemen' : 'swordsmen';
  } else if (profile.useCounterRecruit) {
    if (enemyAir >= 1 && alliedAntiAir < enemyAir + 1 && player.gold >= 8000) {
      pick = 'battle_mage';
    } else if (hasEnemyGates && player.gold >= 15000 && allies.filter((u) => u.type === 'trebuchet').length === 0) {
      pick = 'trebuchet';
    } else if (player.gold >= 16000) {
      pick = 'war_golem';
    } else if (enemyHeavy >= 2 && player.gold >= 7000) {
      pick = 'knights';
    } else if (player.gold >= 6000 && allies.filter((u) => u.type === 'ballista').length < 2) {
      pick = 'ballista';
    } else if (player.gold >= 4000) {
      pick = 'outriders';
    } else if (player.gold >= 3000) {
      pick = 'pikemen';
    }
  } else {
    // Squire / Captain simple mix
    if (player.gold >= 16000) pick = 'war_golem';
    else if (player.gold >= 8000) pick = 'battle_mage';
    else if (player.gold >= 7000) pick = 'knights';
    else if (player.gold >= 6000) pick = 'ballista';
    else if (player.gold >= 4000) pick = 'outriders';
    else if (player.gold >= 3000) pick = 'pikemen';
  }

  if (player.gold < UNIT_DEFS[pick].cost) return null;
  return { type: 'RECRUIT', barracksCoord: landBarracks.coord, unitType: pick };
}
