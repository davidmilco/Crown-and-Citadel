import { HERO_DEFS } from '@/data/heroes';
import { TERRAIN_DEFS } from '@/data/terrain';
import { BASE_DAMAGE, UNIT_DEFS } from '@/data/units';
import {
  getCombatModifiers,
  getGaleSwoopTarget,
  isProtectedByRoyalAegis,
  manhattan,
} from '@/engine/heroes';
import { isUnitVisibleToRealm } from '@/engine/visibility';
import type { CombatPreview, Coord, GameState, RealmId, Unit } from '@/engine/types';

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
      other.hp < (other.tandemPartnerHeroId ? 200 : 100) &&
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

/**
 * Phase 9.1 — Guard Exhaustion:
 * A unit counters at 100% on its 1st melee defense in a turn, 50% on its 2nd,
 * and 0% (Guard Broken!) on its 3rd+ defense in the same turn.
 */
export function getGuardCounterMultiplier(defender: Unit): number {
  const count = defender.defendedCountThisTurn ?? 0;
  if (count <= 0) return 1;
  if (count === 1) return 0.5;
  return 0;
}

/**
 * Phase 9.1 — Surround / Flanking Defense Shred:
 * When 2+ units opposing `defender` are orthogonally adjacent to `defender`
 * (counting `attacker` at `attackerFrom`), each extra surrounder strips -1
 * Terrain Defense Star (capped at the tile's base stars).
 */
export function getSurroundShredStars(
  state: GameState,
  defender: Unit,
  attackerId: string,
  attackerFrom: Coord
): number {
  const baseStars = TERRAIN_DEFS[state.tiles[defender.y][defender.x].terrain].defenseStars;
  if (baseStars <= 0) return 0;
  let adjacentEnemies = manhattan(attackerFrom, defender) === 1 ? 1 : 0;
  for (const u of state.units) {
    if (u.id === attackerId || u.owner === defender.owner) continue;
    if (manhattan(u, defender) === 1) {
      adjacentEnemies += 1;
    }
  }
  return Math.min(baseStars, Math.max(0, adjacentEnemies - 1));
}

/**
 * Phase 9.1 — Pursuit / Rout Surge:
 * Active from Turn 3+ on full battles (maps with production buildings) when the
 * opposing realm has lost ALL production buildings (Barracks/Aerie/Harbor) and
 * is down to <= 3 units (or <= 2 units with no living Hero).
 * Grants the winning realm +2 Move & 2x Valor, and inflicts -25% Def (Broken Morale)
 * on cornered stragglers so mop-up turns become a fast, heroic victory lap.
 */
export function isPursuitActive(state: GameState, attackingRealm: RealmId): boolean {
  if (state.turn < 3 || state.winner) return false;
  const enemyRealm: RealmId = attackingRealm === 'solaria' ? 'ironhold' : 'solaria';

  let attackerHasProduction = false;
  let enemyProductionCount = 0;
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      const t = state.tiles[y][x];
      if (!TERRAIN_DEFS[t.terrain].recruitsDomain) continue;
      if (t.owner === attackingRealm) attackerHasProduction = true;
      else if (t.owner === enemyRealm) enemyProductionCount += 1;
    }
  }
  if (!attackerHasProduction || enemyProductionCount > 0) return false;

  const enemyUnits = state.units.filter((u) => u.owner === enemyRealm);
  if (enemyUnits.length === 0) return false;
  if (enemyUnits.length <= 3) return true;
  const enemyHasHero = enemyUnits.some((u) => u.heroId !== undefined);
  return !enemyHasHero && enemyUnits.length <= 2;
}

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
  const brokenMoraleActive = isPursuitActive(state, attacker.owner);
  const isArmorPiercing =
    attacker.type === 'battle_mage' ||
    attacker.type === 'ballista' ||
    attacker.type === 'trebuchet';
  const piercedPowerDef = isArmorPiercing ? Math.floor(defMods.powerDefenseAdded * 0.5) : 0;
  const effectiveDefDef = Math.max(
    40,
    defMods.defense + defVet - piercedPowerDef - (brokenMoraleActive ? 25 : 0)
  );
  const baseDefStars = TERRAIN_DEFS[state.tiles[defender.y][defender.x].terrain].defenseStars;
  const surroundShredStars = getSurroundShredStars(state, defender, attacker.id, attackerFrom);
  const defTerrainStars = Math.max(0, baseDefStars - surroundShredStars);

  const effectiveAtkHp = attacker.tandemPartnerHeroId
    ? Math.min(100, Math.ceil(attacker.hp / 2))
    : attacker.hp;
  const effectiveDefHp = defender.tandemPartnerHeroId
    ? Math.min(100, Math.ceil(defender.hp / 2))
    : defender.hp;

  const defHasRoyalAegis = isProtectedByRoyalAegis(state, defender);
  const atkHasRoyalAegis = isProtectedByRoyalAegis(state, attacker);
  const galeBehind = getGaleSwoopTarget(state, attacker, attackerFrom, defender);
  const galeSwoopActive = Boolean(
    galeBehind && BASE_DAMAGE[attacker.type][galeBehind.type] > 0
  );

  const computeStrike = (luck: number) => {
    let total = computeRawDamage({
      baseDamage: base,
      attackerHp: effectiveAtkHp,
      defenderHp: effectiveDefHp,
      attackerOffense: effectiveAtkOff,
      defenderDefense: effectiveDefDef,
      defenderTerrainStars: defTerrainStars,
      luck,
    });
    if (attacker.tandemPartnerHeroId && attacker.tandemPartnerUnitType) {
      const remDefHp = Math.max(0, defender.hp - total);
      if (remDefHp > 0) {
        const base2 = BASE_DAMAGE[attacker.tandemPartnerUnitType][defender.type];
        if (base2 > 0) {
          total += computeRawDamage({
            baseDamage: base2,
            attackerHp: effectiveAtkHp,
            defenderHp: Math.min(100, remDefHp),
            attackerOffense: effectiveAtkOff,
            defenderDefense: effectiveDefDef,
            defenderTerrainStars: defTerrainStars,
            luck,
          });
        }
      }
    }
    if (defHasRoyalAegis) {
      total = Math.floor(total * 0.8);
    }
    return total;
  };

  let galeSwoopSecondaryDamage: number | undefined;
  if (galeSwoopActive && galeBehind) {
    const secMods = getCombatModifiers(state, galeBehind.owner, galeBehind);
    const secVet = galeBehind.veteran ? VETERAN_STAT_BONUS : 0;
    const secStars = TERRAIN_DEFS[state.tiles[galeBehind.y][galeBehind.x].terrain].defenseStars;
    let secDmg = computeRawDamage({
      baseDamage: BASE_DAMAGE[attacker.type][galeBehind.type],
      attackerHp: effectiveAtkHp,
      defenderHp: galeBehind.tandemPartnerHeroId
        ? Math.min(100, Math.ceil(galeBehind.hp / 2))
        : galeBehind.hp,
      attackerOffense: effectiveAtkOff,
      defenderDefense: secMods.defense + secVet,
      defenderTerrainStars: secStars,
      luck: 4,
    });
    if (isProtectedByRoyalAegis(state, galeBehind)) {
      secDmg = Math.floor(secDmg * 0.8);
    }
    galeSwoopSecondaryDamage = Math.min(galeBehind.hp, secDmg);
  }

  const minDmg = computeStrike(0);
  const maxDmg = computeStrike(9);
  const expectedDmg = computeStrike(4);

  const dist = manhattan(attackerFrom, defender);
  const isDirectAttack = atkDef.minRange === 1 && atkDef.maxRange === 1 && dist === 1;
  const defenderIsDirect = defDef.minRange === 1 && defDef.maxRange === 1;
  const defenderCanHitAttacker = BASE_DAMAGE[defender.type][attacker.type] > 0;
  const expectedSurvivingHp = defender.hp - expectedDmg;
  const guardMult = getGuardCounterMultiplier(defender);
  const guardExhaustionPct = Math.round(guardMult * 100);
  const canCounter =
    isDirectAttack &&
    defenderIsDirect &&
    defenderCanHitAttacker &&
    expectedSurvivingHp > 0 &&
    guardMult > 0;

  let counterMin = 0;
  let counterMax = 0;
  let counterExpected = 0;

  if (canCounter) {
    const counterBase = BASE_DAMAGE[defender.type][attacker.type];
    const atkTerrainStars = TERRAIN_DEFS[state.tiles[attackerFrom.y][attackerFrom.x].terrain].defenseStars;

    const computeCounter = (survHp: number, luck: number) => {
      const defCounterHp = defender.tandemPartnerHeroId
        ? Math.min(100, Math.ceil(survHp / 2))
        : Math.min(100, survHp);
      let total = computeRawDamage({
        baseDamage: counterBase,
        attackerHp: defCounterHp,
        defenderHp: effectiveAtkHp,
        attackerOffense: effectiveDefOff,
        defenderDefense: effectiveAtkDef,
        defenderTerrainStars: atkTerrainStars,
        luck,
      });
      if (defender.tandemPartnerHeroId && defender.tandemPartnerUnitType) {
        const remAtkHp = Math.max(0, attacker.hp - total);
        if (remAtkHp > 0) {
          const cBase2 = BASE_DAMAGE[defender.tandemPartnerUnitType][attacker.type];
          if (cBase2 > 0) {
            total += computeRawDamage({
              baseDamage: cBase2,
              attackerHp: defCounterHp,
              defenderHp: Math.min(100, remAtkHp),
              attackerOffense: effectiveDefOff,
              defenderDefense: effectiveAtkDef,
              defenderTerrainStars: atkTerrainStars,
              luck,
            });
          }
        }
      }
      if (atkHasRoyalAegis) {
        total = Math.floor(total * 0.8);
      }
      if (galeSwoopActive) {
        total = Math.floor(total * 0.5);
      }
      if (guardMult < 1) {
        total = Math.floor(total * guardMult);
      }
      return total;
    };

    counterMin = computeCounter(Math.max(1, defender.hp - maxDmg), 0);
    counterMax = computeCounter(Math.max(1, defender.hp - minDmg), 9);
    counterExpected = computeCounter(expectedSurvivingHp, 4);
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
    galeSwoopActive,
    galeSwoopSecondaryDamage,
    royalAegisActive: defHasRoyalAegis,
    surroundShredStars,
    guardExhaustionPct,
    brokenMoraleActive,
  };
}
