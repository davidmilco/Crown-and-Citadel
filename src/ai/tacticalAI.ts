import { chooseRecruitmentAction } from '@/ai/economyAI';
import { buildInfluenceMaps, countAuraAlliesAt, type InfluenceMaps } from '@/ai/influence';
import { AI_PROFILES, type AiDifficulty, type AiProfile } from '@/ai/profiles';
import { HERO_DEFS } from '@/data/heroes';
import { MAX_CAPTURE_POINTS, TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import { executeAction } from '@/engine/actions';
import {
  computeCombatPreview,
  getAttackableEnemyGates,
  getAttackableEnemyUnits,
  getHealableAllies,
} from '@/engine/combat';
import {
  canActivateHeroPower,
  getRealmHero,
  isInCommandAura,
  manhattan,
} from '@/engine/heroes';
import { computeReachableTiles, getUnloadableTiles } from '@/engine/pathfinding';
import { nextRandom } from '@/engine/rng';
import type { ActionEvent, GameAction, GameState, Unit } from '@/engine/types';

function shouldPopHeroPower(state: GameState, profile: AiProfile): boolean {
  const realm = state.activeRealm;
  if (!canActivateHeroPower(state, realm)) return false;
  if (!profile.smartHeroPower) return true;

  const hero = getRealmHero(state, realm);
  if (!hero) return false;
  const heroDef = HERO_DEFS[state.players[realm].heroId];

  // If power heals, check if at least 2 allies in radius are wounded
  if (heroDef.powerHealAmount > 0) {
    const wounded = state.units.filter(
      (u) =>
        u.owner === realm &&
        u.hp <= 75 &&
        manhattan(hero, u) <= heroDef.powerHealRadius
    );
    if (wounded.length >= 2) return true;
  }

  // Signature AoE Hero Powers (Mona, Percy, Vespera, Malakor): pop when 2+ enemies are in AoE radius
  if (heroDef.powerAoEDamage && heroDef.powerAoERadius) {
    const enemiesInAoE = state.units.filter(
      (u) => u.owner !== realm && manhattan(hero, u) <= heroDef.powerAoERadius!
    );
    if (enemiesInAoE.length >= 2) return true;
  }

  // Signature Breakthrough Hero Power (Tilly): pop when Hero can score a KO or breach a Gate this turn
  if (heroDef.powerBreakthrough && !hero.acted) {
    const heroReach = computeReachableTiles(state, hero);
    for (const d of heroReach.destinations) {
      const enemies = getAttackableEnemyUnits(state, hero, d);
      if (enemies.some((e) => computeCombatPreview(state, hero, d, e).attackerDamageExpected >= e.hp)) {
        return true;
      }
      const gates = getAttackableEnemyGates(state, hero, d);
      if (gates.some((g) => (state.tiles[g.y]?.[g.x]?.gateHp ?? 100) <= 75)) {
        return true;
      }
    }
  }

  // Otherwise pop when at least 2 unacted units can attack an enemy this turn
  let readyAttackers = 0;
  for (const u of state.units) {
    if (u.owner !== realm || u.acted) continue;
    const reach = computeReachableTiles(state, u);
    const canStrike = reach.destinations.some(
      (d) => getAttackableEnemyUnits(state, u, d).length > 0
    );
    if (canStrike) readyAttackers += 1;
    if (readyAttackers >= 2) return true;
  }

  return false;
}

function selectNextUnitToAct(
  state: GameState,
  unacted: Unit[],
  profile: AiProfile
): Unit {
  if (!profile.smartUnitOrdering || unacted.length <= 1) {
    return unacted[0];
  }

  // Grandmaster ordering:
  // 1. Living Hero first (to project Command Aura before allies strike)
  const hero = unacted.find((u) => u.heroId !== undefined);
  if (hero) return hero;

  // 2. Indirect siege units next (soften enemies with zero counterattack)
  const indirect = unacted.find((u) => !UNIT_DEFS[u.type].canMoveAndAttack && UNIT_DEFS[u.type].maxRange > 1);
  if (indirect) return indirect;

  // 3. Capturers standing on enemy/neutral properties
  const capReady = unacted.find((u) => {
    if (!UNIT_DEFS[u.type].canCapture) return false;
    const t = state.tiles[u.y][u.x];
    return TERRAIN_DEFS[t.terrain].capturable && t.owner !== u.owner;
  });
  if (capReady) return capReady;

  // 4. Highest cost / strongest striker next to secure kills before counterattacks
  return [...unacted].sort((a, b) => (UNIT_DEFS[b.type].cost || 0) - (UNIT_DEFS[a.type].cost || 0))[0];
}

export function scoreUnitActions(
  state: GameState,
  unit: Unit,
  profile: AiProfile,
  influence: InfluenceMaps
): GameAction {
  const realm = state.activeRealm;
  const def = UNIT_DEFS[unit.type];
  const reachable = computeReachableTiles(state, unit);
  const enemyUnits = state.units.filter((u) => u.owner !== realm);
  const isIndirect = !def.canMoveAndAttack && def.maxRange > 1;
  const ownCost = def.cost || 14000;

  let rngCursor = state.rngState ^ (unit.x * 73856093) ^ (unit.y * 19349663);
  const jitter = () => {
    if (profile.noise <= 0) return 0;
    const r = nextRandom(rngCursor);
    rngCursor = r.nextState;
    return (r.value - 0.5) * 2 * profile.noise;
  };

  let bestAction: GameAction = {
    type: 'MOVE_AND_WAIT',
    unitId: unit.id,
    to: { x: unit.x, y: unit.y },
  };
  let bestScore = -Infinity;

  for (const dest of reachable.destinations) {
    const destTile = state.tiles[dest.y][dest.x];
    const threatHere = influence.enemyThreat[dest.y][dest.x];
    // Screen fragile indirects & wounded units/heroes without making healthy frontline units timid
    const fragility = isIndirect
      ? profile.protectIndirectWeight * 1.1
      : unit.heroId && unit.hp < 55
        ? 1.1
        : profile.protectVeterans && unit.veteran && unit.hp < 65
          ? 0.9
          : unit.hp < 50
            ? 0.55
            : 0.18;
    const threatPenalty = threatHere * profile.threatWeight * fragility;

    const auraBonusHere =
      unit.heroId !== undefined
        ? countAuraAlliesAt(state, realm, unit.id, dest) * profile.heroAuraWeight
        : isInCommandAura(state, realm, dest)
          ? 18
          : 0;

    const vetHealMult = profile.protectVeterans && unit.veteran ? 1.45 : 1;
    const healBonusHere =
      unit.hp <= 55 &&
      destTile.owner === realm &&
      TERRAIN_DEFS[destTile.terrain].healsDomain === def.domain
        ? (100 - unit.hp) * 1.6 * vetHealMult
        : 0;

    // 0. Unload cargo if transport is carrying units
    if (unit.cargo && unit.cargo.length > 0) {
      const passenger = unit.cargo[0];
      const unloadTiles = getUnloadableTiles(state, unit, dest, passenger);
      if (unloadTiles.length > 0) {
        const unloadScore = 440 - threatPenalty + jitter();
        if (unloadScore > bestScore) {
          bestScore = unloadScore;
          bestAction = {
            type: 'MOVE_AND_UNLOAD',
            unitId: unit.id,
            to: dest,
            cargoUnitId: passenger.id,
            unloadTo: unloadTiles[0],
          };
        }
      }
    }

    // A. Capture property
    if (
      def.canCapture &&
      TERRAIN_DEFS[destTile.terrain].capturable &&
      destTile.owner !== realm
    ) {
      const capBonus =
        destTile.terrain === 'citadel'
          ? 12000
          : destTile.terrain === 'barracks' ||
              destTile.terrain === 'aerie' ||
              destTile.terrain === 'harbor'
            ? 560
            : destTile.terrain === 'war_shrine' ||
                destTile.terrain === 'aegis_shrine' ||
                destTile.terrain === 'sun_shrine'
              ? 480
              : 360;
      const score = capBonus - threatPenalty * 0.25 + jitter();
      if (score > bestScore) {
        bestScore = score;
        bestAction = { type: 'MOVE_AND_CAPTURE', unitId: unit.id, to: dest };
      }
    }

    // A2. Sun Cleric heals adjacent wounded ally
    if (unit.type === 'sun_cleric') {
      const healables = getHealableAllies(state, unit, dest);
      for (const ally of healables) {
        const allyCost = ally.heroId ? 14000 : UNIT_DEFS[ally.type].cost || 4000;
        const missing = 100 - ally.hp;
        const vetPriority = profile.protectVeterans && ally.veteran ? 90 : 0;
        const healScore =
          (allyCost / 1000) * Math.min(50, missing) * 1.15 +
          vetPriority -
          threatPenalty * 0.25 +
          jitter();
        if (healScore > bestScore) {
          bestScore = healScore;
          bestAction = {
            type: 'MOVE_AND_HEAL',
            unitId: unit.id,
            to: dest,
            targetUnitId: ally.id,
          };
        }
      }
    }

    // B. Attack enemy units
    const targets = getAttackableEnemyUnits(state, unit, dest);
    for (const target of targets) {
      const preview = computeCombatPreview(state, unit, dest, target);
      const targetCost = UNIT_DEFS[target.type].cost || 15000;
      const targetTile = state.tiles[target.y][target.x];

      const killBonus = preview.attackerDamageExpected >= target.hp ? 280 : 0;
      const heroTargetBonus = target.heroId ? 90 : 0;
      const critHuntBonus =
        profile.useCritPositioning && preview.critLabel ? 55 * profile.combatSkill : 0;
      const vetTargetBonus = profile.protectVeterans && target.veteran ? 45 : 0;
      const isEnemyCapturing =
        TERRAIN_DEFS[targetTile.terrain].capturable &&
        targetTile.owner !== target.owner &&
        (targetTile.capturePoints ?? MAX_CAPTURE_POINTS) < MAX_CAPTURE_POINTS;
      const interruptBonus = isEnemyCapturing ? profile.captureInterruptWeight : 0;

      const tradeValue =
        (targetCost * (preview.attackerDamageExpected / 100) * 0.085 -
          ownCost * (preview.counterDamageExpected / 100) * 0.065) *
        profile.combatSkill;

      const blocksOwnProduction =
        destTile.owner === realm &&
        Boolean(TERRAIN_DEFS[destTile.terrain].recruitsDomain) &&
        unit.hp > 55;
      const productionBlockPenalty = blocksOwnProduction ? 140 : 0;

      const score =
        tradeValue +
        killBonus * profile.combatSkill +
        heroTargetBonus +
        critHuntBonus +
        vetTargetBonus +
        interruptBonus +
        auraBonusHere +
        TERRAIN_DEFS[destTile.terrain].defenseStars * 12 -
        threatPenalty * 0.6 -
        productionBlockPenalty +
        jitter();

      if (score > bestScore) {
        bestScore = score;
        bestAction = {
          type: 'MOVE_AND_ATTACK',
          unitId: unit.id,
          to: dest,
          targetUnitId: target.id,
        };
      }
    }

    // C. Attack enemy Castle Gate
    const gates = getAttackableEnemyGates(state, unit, dest);
    for (const gateCoord of gates) {
      const gateScore = 155 + def.gateDamage * 1.2 + auraBonusHere - threatPenalty * 0.4 + jitter();
      if (gateScore > bestScore) {
        bestScore = gateScore;
        bestAction = {
          type: 'MOVE_AND_ATTACK_GATE',
          unitId: unit.id,
          to: dest,
          gateCoord,
        };
      }
    }

    // D. Tactical positioning / advance toward objective
    let nearestDist = 999;
    if (def.canCapture && influence.captureTargets.length > 0) {
      for (const ct of influence.captureTargets) {
        const d = manhattan(dest, ct.coord);
        if (d < nearestDist) nearestDist = d;
      }
    }
    if (nearestDist === 999) {
      for (const e of enemyUnits) {
        const d = manhattan(dest, e);
        if (d < nearestDist) nearestDist = d;
      }
    }
    if (nearestDist === 999 && influence.enemyCitadel) {
      nearestDist = manhattan(dest, influence.enemyCitadel);
    }

    const blocksOwnProduction =
      destTile.owner === realm &&
      Boolean(TERRAIN_DEFS[destTile.terrain].recruitsDomain) &&
      unit.hp > 55;
    const productionBlockPenalty = blocksOwnProduction ? 160 : 0;

    const supplyBonus = destTile.supplyGold && destTile.supplyGold > 0 ? 420 : 0;
    const posScore =
      110 +
      supplyBonus -
      nearestDist * 8.5 +
      TERRAIN_DEFS[destTile.terrain].defenseStars * 7 +
      auraBonusHere +
      healBonusHere -
      threatPenalty -
      productionBlockPenalty +
      jitter();

    if (posScore > bestScore) {
      bestScore = posScore;
      bestAction = { type: 'MOVE_AND_WAIT', unitId: unit.id, to: dest };
    }
  }

  return bestAction;
}

export function chooseActionForDifficulty(
  state: GameState,
  difficulty: AiDifficulty = 'captain'
): GameAction {
  const realm = state.activeRealm;
  const profile = AI_PROFILES[difficulty];

  // 1. Evaluate Hero Power timing
  if (shouldPopHeroPower(state, profile)) {
    return { type: 'ACTIVATE_HERO_POWER' };
  }

  // 2. Pick next unacted unit and score all legal actions (fallen Heroes auto-respawn at turn start)
  const unacted = state.units.filter((u) => u.owner === realm && !u.acted);
  if (unacted.length > 0) {
    const influence = buildInfluenceMaps(state, realm);
    const unit = selectNextUnitToAct(state, unacted, profile);
    return scoreUnitActions(state, unit, profile, influence);
  }

  // 4. Strategic Recruitment Planner
  const recruitAction = chooseRecruitmentAction(state, realm, profile);
  if (recruitAction) return recruitAction;

  return { type: 'END_TURN' };
}

export function runAiTurn(
  initialState: GameState,
  difficulty: AiDifficulty = 'captain'
): { state: GameState; events: ActionEvent[] } {
  let state = initialState;
  const allEvents: ActionEvent[] = [];
  const startRealm = state.activeRealm;

  for (let guard = 0; guard < 80; guard++) {
    if (state.winner || state.activeRealm !== startRealm) break;
    const action = chooseActionForDifficulty(state, difficulty);
    const result = executeAction(state, action);
    state = result.state;
    allEvents.push(...result.events);
    if (action.type === 'END_TURN') break;
  }

  return { state, events: allEvents };
}
