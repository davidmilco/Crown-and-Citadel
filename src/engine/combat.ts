import { HERO_DEFS } from '@/data/heroes';
import { TERRAIN_DEFS } from '@/data/terrain';
import { BASE_DAMAGE, UNIT_DEFS } from '@/data/units';
import { getCombatModifiers, manhattan } from '@/engine/heroes';
import { isUnitVisibleToRealm } from '@/engine/visibility';
import type { CombatPreview, Coord, GameState, Unit } from '@/engine/types';

export function displayedHp(hp: number): number {
  if (hp <= 0) return 0;
  return Math.ceil(hp / 10);
}

/**
 * Advance Wars–style transparent damage formula:
 * floor((B * (A_Hero / 100) + L) * (HP_A / 10) * ((200 - (D_Hero + T_D * 10 * (HP_D / 10))) / 100))
 */
export function computeRawDamage(params: {
  baseDamage: number;
  attackerHp: number;
  defenderHp: number;
  attackerOffense: number;
  defenderDefense: number;
  defenderTerrainStars: number;
  luck: number;
}): number {
  const {
    baseDamage,
    attackerHp,
    defenderHp,
    attackerOffense,
    defenderDefense,
    defenderTerrainStars,
    luck,
  } = params;

  if (baseDamage <= 0 || attackerHp <= 0 || defenderHp <= 0) return 0;

  const hpA = displayedHp(attackerHp);
  const hpD = displayedHp(defenderHp);
  const attackPart = (baseDamage * (attackerOffense / 100) + luck) * (hpA / 10);
  const defenseTotal = defenderDefense + defenderTerrainStars * 10 * (hpD / 10);
  const defenseMultiplier = Math.max(0.1, (200 - defenseTotal) / 100);

  return Math.max(0, Math.floor(attackPart * defenseMultiplier));
}

export function canUnitAttackCoord(
  unit: Unit,
  fromCoord: Coord,
  targetCoord: Coord
): boolean {
  const def = UNIT_DEFS[unit.type];
  if (def.maxRange <= 0) return false;
  const moved = fromCoord.x !== unit.x || fromCoord.y !== unit.y;
  if (moved && !def.canMoveAndAttack) return false;
  const dist = manhattan(fromCoord, targetCoord);
  return dist >= def.minRange && dist <= def.maxRange;
}

export function getAttackableEnemyUnits(
  state: GameState,
  unit: Unit,
  fromCoord: Coord
): Unit[] {
  return state.units.filter(
    (other) =>
      other.owner !== unit.owner &&
      BASE_DAMAGE[unit.type][other.type] > 0 &&
      canUnitAttackCoord(unit, fromCoord, other) &&
      isUnitVisibleToRealm(state, other, unit.owner)
  );
}

export function getHealableAllies(
  state: GameState,
  unit: Unit,
  fromCoord: Coord
): Unit[] {
  if (unit.type !== 'sun_cleric') return [];
  return state.units.filter(
    (other) =>
      other.owner === unit.owner &&
      other.id !== unit.id &&
      other.hp < 100 &&
      manhattan(fromCoord, other) === 1
  );
}

export function getAttackableEnemyGates(
  state: GameState,
  unit: Unit,
  fromCoord: Coord
): Coord[] {
  if (UNIT_DEFS[unit.type].gateDamage <= 0) return [];
  const results: Coord[] = [];
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      const tile = state.tiles[y][x];
      if (
        tile.terrain === 'gate' &&
        tile.owner &&
        tile.owner !== unit.owner &&
        (tile.gateHp ?? 0) > 0 &&
        canUnitAttackCoord(unit, fromCoord, { x, y })
      ) {
        results.push({ x, y });
      }
    }
  }
  return results;
}

export function computeGateDamage(
  state: GameState,
  attacker: Unit,
  fromCoord: Coord
): number {
  const def = UNIT_DEFS[attacker.type];
  const mods = getCombatModifiers(state, attacker.owner, fromCoord);
  const hpA = displayedHp(attacker.hp);
  const player = state.players[attacker.owner];
  const sapperMult = player.activeRelicId === 'sappers_kit' ? 1.15 : 1;
  const powerGateBonus =
    player.heroPowerActive && HERO_DEFS[player.heroId].powerGateDamageBonus
      ? 1 + (HERO_DEFS[player.heroId].powerGateDamageBonus ?? 0) / 100
      : 1;
  return Math.max(
    1,
    Math.floor(def.gateDamage * (mods.offense / 100) * sapperMult * powerGateBonus * (hpA / 10))
  );
}

export const VETERAN_STAT_BONUS = 10;

export interface PositionalCrit {
  label: string;
  bonus: number;
}

/**
 * Computes transparent, Wargroove-style positional crit bonuses (+15% Atk):
 * - Knights / Outriders (Charge): moved 4+ tiles before striking
 * - Pikemen / Swordsmen (Phalanx): adjacent to another allied foot unit
 * - Ballista / Trebuchet (High Ground): firing from Mountain, Wall, or Citadel
 * - Gryphon Riders / Wind Drakes (Flank Dive): target has no adjacent allies
 */
export function getPositionalCrit(
  state: GameState,
  attacker: Unit,
  attackerFrom: Coord,
  defender: Unit,
  movedDistOverride?: number
): PositionalCrit | null {
  const movedDist = movedDistOverride ?? manhattan(attacker, attackerFrom);

  if (
    (attacker.type === 'knights' || attacker.type === 'outriders') &&
    movedDist >= 4
  ) {
    return { label: 'Charge', bonus: 15 };
  }

  if (attacker.type === 'pikemen' || attacker.type === 'swordsmen') {
    const hasFootAlly = state.units.some((u) => {
      if (u.owner !== attacker.owner || u.id === attacker.id) return false;
      const mt = UNIT_DEFS[u.type].moveType;
      return (
        (mt === 'foot' || mt === 'foot_heavy') &&
        manhattan(attackerFrom, u) === 1
      );
    });
    if (hasFootAlly) {
      return { label: 'Phalanx', bonus: 15 };
    }
  }

  if (attacker.type === 'ballista' || attacker.type === 'trebuchet') {
    const terrain = state.tiles[attackerFrom.y]?.[attackerFrom.x]?.terrain;
    if (terrain === 'mountain' || terrain === 'wall' || terrain === 'citadel') {
      return { label: 'High Ground', bonus: 15 };
    }
  }

  if (attacker.type === 'gryphon_riders' || attacker.type === 'wind_drakes') {
    const defenderHasSupport = state.units.some(
      (u) =>
        u.owner === defender.owner &&
        u.id !== defender.id &&
        manhattan(defender, u) === 1
    );
    if (!defenderHasSupport) {
      return { label: 'Flank Dive', bonus: 15 };
    }
  }

  return null;
}

export function computeCombatPreview(
  state: GameState,
  attacker: Unit,
  attackerFrom: Coord,
  defender: Unit
): CombatPreview {
  const atkDef = UNIT_DEFS[attacker.type];
  const defDef = UNIT_DEFS[defender.type];
  const base = BASE_DAMAGE[attacker.type][defender.type];
  const atkMods = getCombatModifiers(state, attacker.owner, attackerFrom);
  const defMods = getCombatModifiers(state, defender.owner, defender);
  const crit = getPositionalCrit(state, attacker, attackerFrom, defender);
  const atkVet = attacker.veteran ? VETERAN_STAT_BONUS : 0;
  const defVet = defender.veteran ? VETERAN_STAT_BONUS : 0;
  const effectiveAtkOff = atkMods.offense + atkVet + (crit?.bonus ?? 0);
  const effectiveAtkDef = atkMods.defense + atkVet;
  const effectiveDefOff = defMods.offense + defVet;
  const effectiveDefDef = defMods.defense + defVet;
  const defTerrainStars = TERRAIN_DEFS[state.tiles[defender.y][defender.x].terrain].defenseStars;

  const minDmg = computeRawDamage({
    baseDamage: base,
    attackerHp: attacker.hp,
    defenderHp: defender.hp,
    attackerOffense: effectiveAtkOff,
    defenderDefense: effectiveDefDef,
    defenderTerrainStars: defTerrainStars,
    luck: 0,
  });
  const maxDmg = computeRawDamage({
    baseDamage: base,
    attackerHp: attacker.hp,
    defenderHp: defender.hp,
    attackerOffense: effectiveAtkOff,
    defenderDefense: effectiveDefDef,
    defenderTerrainStars: defTerrainStars,
    luck: 9,
  });
  const expectedDmg = computeRawDamage({
    baseDamage: base,
    attackerHp: attacker.hp,
    defenderHp: defender.hp,
    attackerOffense: effectiveAtkOff,
    defenderDefense: effectiveDefDef,
    defenderTerrainStars: defTerrainStars,
    luck: 4,
  });

  const dist = manhattan(attackerFrom, defender);
  const isDirectAttack = atkDef.minRange === 1 && atkDef.maxRange === 1 && dist === 1;
  const defenderIsDirect = defDef.minRange === 1 && defDef.maxRange === 1;
  const defenderCanHitAttacker = BASE_DAMAGE[defender.type][attacker.type] > 0;
  const expectedSurvivingHp = defender.hp - expectedDmg;
  const canCounter =
    isDirectAttack && defenderIsDirect && defenderCanHitAttacker && expectedSurvivingHp > 0;

  let counterMin = 0;
  let counterMax = 0;
  let counterExpected = 0;

  if (canCounter) {
    const counterBase = BASE_DAMAGE[defender.type][attacker.type];
    const atkTerrainStars = TERRAIN_DEFS[state.tiles[attackerFrom.y][attackerFrom.x].terrain].defenseStars;

    counterMin = computeRawDamage({
      baseDamage: counterBase,
      attackerHp: Math.max(1, defender.hp - maxDmg),
      defenderHp: attacker.hp,
      attackerOffense: effectiveDefOff,
      defenderDefense: effectiveAtkDef,
      defenderTerrainStars: atkTerrainStars,
      luck: 0,
    });
    counterMax = computeRawDamage({
      baseDamage: counterBase,
      attackerHp: Math.max(1, defender.hp - minDmg),
      defenderHp: attacker.hp,
      attackerOffense: effectiveDefOff,
      defenderDefense: effectiveAtkDef,
      defenderTerrainStars: atkTerrainStars,
      luck: 9,
    });
    counterExpected = computeRawDamage({
      baseDamage: counterBase,
      attackerHp: expectedSurvivingHp,
      defenderHp: attacker.hp,
      attackerOffense: effectiveDefOff,
      defenderDefense: effectiveAtkDef,
      defenderTerrainStars: atkTerrainStars,
      luck: 4,
    });
  }

  return {
    attackerDamageMin: minDmg,
    attackerDamageMax: maxDmg,
    attackerDamageExpected: expectedDmg,
    counterDamageMin: counterMin,
    counterDamageMax: counterMax,
    counterDamageExpected: counterExpected,
    canCounter,
    attackerInAura: atkMods.inAura,
    defenderInAura: defMods.inAura,
    critLabel: crit?.label,
    critBonus: crit?.bonus,
    attackerVeteran: Boolean(attacker.veteran),
    defenderVeteran: Boolean(defender.veteran),
  };
}
