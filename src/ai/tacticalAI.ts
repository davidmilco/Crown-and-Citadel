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
import type { ActionEvent, Coord, GameAction, GameState, RealmId, Unit } from '@/engine/types';
import { isUnitVisibleToRealm } from '@/engine/visibility';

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

/**
 * Fair AI Capture-Threat Look-Ahead (Phase 8.3):
 * Inspects ONLY visible enemy capturers within 1-2 turns of our own Citadel or
 * production/economy properties so Tactician & Grandmaster can preemptively
 * block or neutralize imminent captures without ever peeking through Fog of War.
 */
interface CaptureThreatInfo {
  threatenedKeys: Map<string, number>;
  threateningEnemyIds: Map<string, number>;
}

function analyzeCaptureThreats(state: GameState, realm: RealmId): CaptureThreatInfo {
  const threatenedKeys = new Map<string, number>();
  const threateningEnemyIds = new Map<string, number>();

  const ownProps: Array<{ coord: Coord; weight: number }> = [];
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      const tile = state.tiles[y][x];
      if (tile.owner !== realm || !TERRAIN_DEFS[tile.terrain].capturable) continue;
      const weight =
        tile.terrain === 'citadel'
          ? 900
          : tile.terrain === 'barracks' || tile.terrain === 'aerie' || tile.terrain === 'harbor'
            ? 240
            : 110;
      ownProps.push({ coord: { x, y }, weight });
    }
  }
  if (ownProps.length === 0) return { threatenedKeys, threateningEnemyIds };

  const visibleEnemyCapturers = state.units.filter(
    (u) =>
      u.owner !== realm &&
      UNIT_DEFS[u.type].canCapture &&
      isUnitVisibleToRealm(state, u, realm)
  );

  for (const enemy of visibleEnemyCapturers) {
    const moveRange = UNIT_DEFS[enemy.type].move;
    let maxThreat = 0;
    for (const prop of ownProps) {
      const dist = manhattan(enemy, prop.coord);
      if (dist <= moveRange) {
        const urgency = dist === 0 ? prop.weight * 1.5 : prop.weight;
        const key = `${prop.coord.x},${prop.coord.y}`;
        threatenedKeys.set(key, Math.max(threatenedKeys.get(key) ?? 0, urgency));
        if (urgency > maxThreat) maxThreat = urgency;
      } else if (dist <= moveRange + 2 && prop.weight >= 240) {
        const urgency = prop.weight * 0.45;
        const key = `${prop.coord.x},${prop.coord.y}`;
        threatenedKeys.set(key, Math.max(threatenedKeys.get(key) ?? 0, urgency));
        if (urgency > maxThreat) maxThreat = urgency;
      }
    }
    if (maxThreat > 0) {
      threateningEnemyIds.set(enemy.id, maxThreat);
    }
  }

  return { threatenedKeys, threateningEnemyIds };
}

function selectNextUnitToAct(
  state: GameState,
  unacted: Unit[],
  profile: AiProfile
): Unit {
  if (!profile.smartUnitOrdering || unacted.length <= 1) {
    return unacted[0];
  }

  // Grandmaster multi-action turn sequencing:
  // 1. Living Hero first (projects Command Aura before allies strike)
  const hero = unacted.find((u) => u.heroId !== undefined);
  if (hero) return hero;

  // 2. Indirect siege units next (soften enemies with zero counterattack)
  const indirect = unacted.find(
    (u) => !UNIT_DEFS[u.type].canMoveAndAttack && UNIT_DEFS[u.type].maxRange > 1
  );
  if (indirect) return indirect;

  // 3. Capturers already standing on enemy/neutral properties (finish captures / win Citadel)
  const capReady = unacted.find((u) => {
    if (!UNIT_DEFS[u.type].canCapture) return false;
    const t = state.tiles[u.y][u.x];
    return TERRAIN_DEFS[t.terrain].capturable && t.owner !== u.owner;
  });
  if (capReady) return capReady;

  // 4. Loaded transports before frontline blockers occupy drop zones
  const loadedTransport = unacted.find((u) => u.cargo && u.cargo.length > 0);
  if (loadedTransport) return loadedTransport;

  // 5. Support healers after frontline strikes only if no healthy striker is waiting;
  //    prioritize highest-cost combat strikers to secure kills before counterattacks
  return [...unacted].sort((a, b) => {
    const aSupport = a.type === 'sun_cleric' ? 1 : 0;
    const bSupport = b.type === 'sun_cleric' ? 1 : 0;
    if (aSupport !== bSupport) return aSupport - bSupport;
    return (UNIT_DEFS[b.type].cost || 0) - (UNIT_DEFS[a.type].cost || 0);
  })[0];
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
  const enemyUnits = state.units.filter(
    (u) => u.owner !== realm && isUnitVisibleToRealm(state, u, realm)
  );
  const captureThreats = profile.useLookAhead
    ? analyzeCaptureThreats(state, realm)
    : null;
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
      const passengerDef = UNIT_DEFS[passenger.type];
      const unloadTiles = getUnloadableTiles(state, unit, dest, passenger);
      if (unloadTiles.length > 0) {
        if (profile.useLookAhead) {
          for (const drop of unloadTiles) {
            const dropTile = state.tiles[drop.y][drop.x];
            const dropThreat = influence.enemyThreat[drop.y][drop.x];
            let dropValue = 380;

            if (passengerDef.canCapture) {
              // Huge bonus for dropping a capturer right onto or beside an unowned property
              if (TERRAIN_DEFS[dropTile.terrain].capturable && dropTile.owner !== realm) {
                dropValue += dropTile.terrain === 'citadel' ? 1200 : 320;
              } else if (influence.captureTargets.length > 0) {
                let bestPropDist = 999;
                for (const ct of influence.captureTargets) {
                  const d = manhattan(drop, ct.coord);
                  if (d < bestPropDist) bestPropDist = d;
                }
                dropValue += Math.max(0, 180 - bestPropDist * 28);
              }
            } else if (influence.enemyCitadel) {
              const dist = manhattan(drop, influence.enemyCitadel);
              dropValue += Math.max(0, 120 - dist * 12);
            }

            dropValue += TERRAIN_DEFS[dropTile.terrain].defenseStars * 16;
            const unloadScore =
              dropValue - threatPenalty * 0.6 - dropThreat * profile.threatWeight * 0.45 + jitter();
            if (unloadScore > bestScore) {
              bestScore = unloadScore;
              bestAction = {
                type: 'MOVE_AND_UNLOAD',
                unitId: unit.id,
                to: dest,
                cargoUnitId: passenger.id,
                unloadTo: drop,
              };
            }
          }
        } else {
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
      const imminentCaptureBonus = captureThreats?.threateningEnemyIds.get(target.id) ?? 0;
      const interruptBonus =
        (isEnemyCapturing ? profile.captureInterruptWeight : 0) + imminentCaptureBonus * 0.65;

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
    const bogPenalty =
      destTile.terrain === 'cursed_bog' && def.domain === 'land' ? 65 : 0;
    const blockThreatenedBonus =
      captureThreats?.threatenedKeys.get(`${dest.x},${dest.y}`) ?? 0;
    const posScore =
      110 +
      supplyBonus +
      blockThreatenedBonus * 0.55 -
      nearestDist * 8.5 +
      TERRAIN_DEFS[destTile.terrain].defenseStars * 7 +
      auraBonusHere +
      healBonusHere -
      threatPenalty -
      productionBlockPenalty -
      bogPenalty +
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
