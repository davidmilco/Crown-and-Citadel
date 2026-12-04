import { buildInfluenceMaps } from '@/ai/influence';
import { AI_PROFILES, type AiDifficulty } from '@/ai/profiles';
import { chooseActionForDifficulty } from '@/ai/tacticalAI';
import { HERO_DEFS } from '@/data/heroes';
import { MAX_CAPTURE_POINTS, TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import {
  computeCombatPreview,
  getAttackableEnemyGates,
  getAttackableEnemyUnits,
  getHealableAllies,
} from '@/engine/combat';
import { getRealmHero, isInCommandAura, manhattan } from '@/engine/heroes';
import { computeReachableTiles, getUnitAt } from '@/engine/pathfinding';
import type {
  Coord,
  GameAction,
  GameState,
  MovementType,
  RealmId,
  TerrainType,
  Unit,
  UnitDomain,
  UnitTypeId,
} from '@/engine/types';

export type SageAdviceKind =
  | 'hero_power'
  | 'capture'
  | 'attack_ko'
  | 'attack_crit'
  | 'attack'
  | 'attack_gate'
  | 'heal'
  | 'recruit'
  | 'move_cover'
  | 'move_advance'
  | 'end_turn';

export interface SageWeights {
  frontlineRiskScale: number;
  lethalPenalty: number;
  koBonus: number;
  focusFireBonus: number;
  gatePriority: number;
  progressWeight: number;
  capturePriority: number;
  auraBonus: number;
}

/**
 * Champion weights from 180-battle local Act I sweep (`siege_breaker` profile:
 * 15/15 wins [100%], 4 S-Ranks + 6 A-Ranks, Avg 11.8 turns, Avg 5.0 lost).
 */
export const DEFAULT_SAGE_WEIGHTS: SageWeights = {
  frontlineRiskScale: 0.78,
  lethalPenalty: 195,
  koBonus: 390,
  focusFireBonus: 310,
  gatePriority: 980,
  progressWeight: 40,
  capturePriority: 960,
  auraBonus: 75,
};

export interface SageRecommendation {
  kind: SageAdviceKind;
  action: GameAction;
  /** Primary tile to spotlight (unit starting tile, building tile, or Hero tile) */
  fromTile?: Coord;
  /** Destination tile to draw the march arrow to */
  toTile?: Coord;
  /** Secondary target tile (enemy to strike, ally to heal, gate to breach) */
  targetTile?: Coord;
  unitId?: string;
  unitType?: UnitTypeId;
  targetUnitId?: string;
  targetUnitType?: UnitTypeId;
  recruitUnitType?: UnitTypeId;
  terrain?: TerrainType;
  heroPowerName?: string;
  critLabel?: string;
  expectedDamage?: number;
}

/**
 * Sage Mode eligibility gate.
 * Currently enabled for Act I campaign missions on Squire difficulty,
 * leaving the door open to expand to Act II / Act III later based on feedback.
 */
export function isSageModeEligible(
  missionId: string | null | undefined,
  difficulty: AiDifficulty,
  isTutorial = false,
  isPuzzle = false
): boolean {
  if (isTutorial || isPuzzle) return false;
  if (difficulty !== 'squire') return false;
  if (!missionId) return false;
  return missionId.startsWith('act1_');
}

interface ScoredCandidate {
  rec: SageRecommendation;
  score: number;
}

/**
 * Fast multi-source BFS distance grid that respects impassable rivers, mountains, and walls,
 * so land units route cleanly across bridges and through broken Castle Gates instead of
 * getting stuck staring across a river with naive Manhattan distance!
 */
function computePassableDistGrid(
  state: GameState,
  goals: Coord[],
  moveType: MovementType
): Int16Array {
  const { width, height } = state;
  const dist = new Int16Array(width * height);
  dist.fill(999);
  if (goals.length === 0) return dist;

  const queue: number[] = [];
  for (const g of goals) {
    const idx = g.y * width + g.x;
    if (dist[idx] > 0) {
      dist[idx] = 0;
      queue.push(idx);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const cx = cur % width;
    const cy = (cur - cx) / width;
    const nextDist = dist[cur] + 1;

    const neighbors = [
      cx > 0 ? cur - 1 : -1,
      cx + 1 < width ? cur + 1 : -1,
      cy > 0 ? cur - width : -1,
      cy + 1 < height ? cur + width : -1,
    ];

    for (const ni of neighbors) {
      if (ni < 0 || dist[ni] <= nextDist) continue;
      const nx = ni % width;
      const ny = (ni - nx) / width;
      const tile = state.tiles[ny][nx];
      const cost = TERRAIN_DEFS[tile.terrain].moveCost[moveType];
      // Treat enemy gates as passable with slight extra cost so units march up to breach them
      const isEnemyGate = tile.terrain === 'gate' && tile.owner && tile.owner !== state.activeRealm;
      if (cost === null && !isEnemyGate) continue;
      dist[ni] = nextDist;
      queue.push(ni);
    }
  }

  return dist;
}

/**
 * Fast 1-ply counter-threat evaluator:
 * Computes the worst-case damage Ironhold's reachable units could deal to `unit`
 * if it ends its turn at `dest` with `remainingHp`.
 */
function estimateWorstEnemyReplyDamage(
  state: GameState,
  unit: Unit,
  dest: Coord,
  remainingHp: number,
  enemies: Unit[],
  excludeEnemyId?: string
): { maxSingleHit: number; totalThreat: number; attackers: number } {
  if (remainingHp <= 0) return { maxSingleHit: 0, totalThreat: 0, attackers: 0 };

  const simUnit: Unit = { ...unit, x: dest.x, y: dest.y, hp: remainingHp };
  let maxSingleHit = 0;
  let totalThreat = 0;
  let attackers = 0;

  for (const enemy of enemies) {
    if (enemy.id === excludeEnemyId || enemy.hp <= 0) continue;
    const eDef = UNIT_DEFS[enemy.type];
    const dist = manhattan(enemy, dest);
    const maxStrikeDist = (eDef.minRange > 1 ? 0 : eDef.move) + eDef.maxRange;
    if (dist > maxStrikeDist) continue;
    if (eDef.minRange > 1 && dist < eDef.minRange) continue;

    // Approximate attack tile: for ranged units, enemy stays put; for melee, enemy steps adjacent
    const attackFrom = eDef.minRange > 1 ? { x: enemy.x, y: enemy.y } : enemy;
    const preview = computeCombatPreview(state, enemy, attackFrom, simUnit);
    if (preview.attackerDamageExpected >= 12) {
      attackers += 1;
      totalThreat += preview.attackerDamageExpected;
      if (preview.attackerDamageExpected > maxSingleHit) {
        maxSingleHit = preview.attackerDamageExpected;
      }
    }
  }

  return { maxSingleHit, totalThreat, attackers };
}

/**
 * Checks if softening `target` to `targetHpAfter` enables another unacted ally
 * to finish it for a clean KO this same turn (2-unit focus-fire combo!).
 */
function canAllyFinishTarget(
  state: GameState,
  attackerId: string,
  target: Unit,
  targetHpAfter: number,
  unactedAllies: Unit[]
): boolean {
  if (targetHpAfter <= 0 || targetHpAfter > 65) return false;
  const weakenedTarget: Unit = { ...target, hp: targetHpAfter };

  for (const ally of unactedAllies) {
    if (ally.id === attackerId) continue;
    const aDef = UNIT_DEFS[ally.type];
    const dist = manhattan(ally, target);
    if (dist > aDef.move + aDef.maxRange) continue;
    const preview = computeCombatPreview(state, ally, ally, weakenedTarget);
    if (preview.attackerDamageExpected >= targetHpAfter) {
      return true;
    }
  }
  return false;
}

/**
 * Smart multi-Barracks recruitment planner for Sage Mode:
 * - On early turns with 2+ open Barracks and >= 4,000G, builds a 1,000G Swordsman first
 *   so the player can recruit a second capturer (e.g. Pikeman 3,000G) on the 2nd Barracks!
 * - Once capturers are healthy, invests in strong power units (Knights, Battle Mages,
 *   Sun Clerics, Gryphons, War Golems) rather than flooding low-value units.
 */
function chooseSageRecruitment(state: GameState, realm: RealmId): ScoredCandidate | null {
  const player = state.players[realm];
  if (player.gold < 1000) return null;

  const freeProducers: Array<{ coord: Coord; domain: UnitDomain; terrain: TerrainType }> = [];
  let unclaimedProperties = 0;

  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      const tile = state.tiles[y][x];
      const tDef = TERRAIN_DEFS[tile.terrain];
      if (tDef.capturable && tile.owner !== realm) {
        unclaimedProperties += 1;
      }
      if (tDef.recruitsDomain && tile.owner === realm && !getUnitAt(state, x, y)) {
        freeProducers.push({ coord: { x, y }, domain: tDef.recruitsDomain, terrain: tile.terrain });
      }
    }
  }

  if (freeProducers.length === 0) return null;

  const allies = state.units.filter((u) => u.owner === realm);
  const enemies = state.units.filter((u) => u.owner !== realm);
  const capturers = allies.filter((u) => UNIT_DEFS[u.type].canCapture && !u.heroId).length;
  const woundedAllies = allies.filter((u) => u.hp <= 65).length;
  const clerics = allies.filter((u) => u.type === 'sun_cleric').length;
  const enemyAir = enemies.filter((u) => UNIT_DEFS[u.type].domain === 'air').length;
  const enemyHeavy = enemies.filter(
    (u) => u.type === 'knights' || u.type === 'war_golem' || u.type === 'hero_paladin'
  ).length;
  const alliedAntiAir = allies.filter(
    (u) => u.type === 'battle_mage' || u.type === 'wind_drakes'
  ).length;

  // Prefer closest producer to the front line
  const enemyCentroid =
    enemies.length > 0
      ? {
          x: enemies.reduce((s, e) => s + e.x, 0) / enemies.length,
          y: enemies.reduce((s, e) => s + e.y, 0) / enemies.length,
        }
      : { x: state.width - 1, y: Math.floor(state.height / 2) };

  freeProducers.sort(
    (a, b) =>
      Math.hypot(a.coord.x - enemyCentroid.x, a.coord.y - enemyCentroid.y) -
      Math.hypot(b.coord.x - enemyCentroid.x, b.coord.y - enemyCentroid.y)
  );

  const canAfford = (u: UnitTypeId) => player.gold >= UNIT_DEFS[u].cost;

  // Air / Naval power picks when rich
  for (const prod of freeProducers) {
    if (prod.domain === 'air' && canAfford('gryphon_riders')) {
      const unitType: UnitTypeId = canAfford('dragon')
        ? 'dragon'
        : enemyAir >= 2 && canAfford('wind_drakes')
          ? 'wind_drakes'
          : 'gryphon_riders';
      return {
        score: 760,
        rec: {
          kind: 'recruit',
          action: { type: 'RECRUIT', barracksCoord: prod.coord, unitType },
          fromTile: prod.coord,
          recruitUnitType: unitType,
          terrain: prod.terrain,
        },
      };
    }
  }

  const landProducers = freeProducers.filter((p) => p.domain === 'land');
  if (landProducers.length === 0) return null;
  const bestBarracks = landProducers[0];

  const desiredCapturers = Math.min(4, Math.max(2, Math.ceil(unclaimedProperties / 2)));
  let unitType: UnitTypeId | null = null;
  let priority = 660;

  if (state.turn <= 2 && landProducers.length >= 2 && capturers < desiredCapturers) {
    // Turn 1-2 multi-barracks opening: build Swordsmen (1,000G) + Pikemen (3,000G) across both Barracks!
    if (
      canAfford('swordsmen') &&
      player.gold >= UNIT_DEFS.swordsmen.cost + UNIT_DEFS.pikemen.cost &&
      !canAfford('knights')
    ) {
      unitType = 'swordsmen';
      priority = 780;
    } else if (canAfford('pikemen')) {
      unitType = 'pikemen';
      priority = 760;
    } else if (canAfford('swordsmen')) {
      unitType = 'swordsmen';
      priority = 740;
    }
  } else if (capturers < desiredCapturers && state.turn <= 5) {
    unitType = canAfford('pikemen') && enemyHeavy > 0 ? 'pikemen' : canAfford('swordsmen') ? 'swordsmen' : null;
    priority = 720;
  } else if (canAfford('war_golem')) {
    unitType = 'war_golem';
    priority = 770;
  } else if (enemyAir > 0 && alliedAntiAir < enemyAir && canAfford('battle_mage')) {
    unitType = 'battle_mage';
    priority = 740;
  } else if (canAfford('knights')) {
    unitType = 'knights';
    priority = 740;
  } else if (woundedAllies >= 2 && clerics === 0 && canAfford('sun_cleric')) {
    unitType = 'sun_cleric';
    priority = 700;
  } else if (canAfford('battle_mage')) {
    unitType = 'battle_mage';
    priority = 710;
  } else if (canAfford('outriders') && allies.length < enemies.length + 4) {
    unitType = 'outriders';
    priority = 665;
  } else if (canAfford('pikemen') && (enemyHeavy > 0 || allies.length < enemies.length + 3)) {
    unitType = 'pikemen';
    priority = 650;
  } else if (canAfford('swordsmen') && allies.length < enemies.length + 3) {
    unitType = 'swordsmen';
    priority = 590;
  }

  if (!unitType || !canAfford(unitType)) return null;

  return {
    score: priority,
    rec: {
      kind: 'recruit',
      action: { type: 'RECRUIT', barracksCoord: bestBarracks.coord, unitType },
      fromTile: bestBarracks.coord,
      recruitUnitType: unitType,
      terrain: bestBarracks.terrain,
    },
  };
}

/**
 * Evaluates all legal actions across all unacted units with 1-ply enemy counter-threat
 * lookahead, 2-unit focus-fire combo detection, and multi-Barracks opening economy.
 */
export function computeSageAdvice(
  state: GameState,
  weights: SageWeights = DEFAULT_SAGE_WEIGHTS
): SageRecommendation {
  const realm = state.activeRealm;
  const profile = AI_PROFILES.grandmaster;

  // 1. Check Hero Power first
  const topAiAction = chooseActionForDifficulty(state, 'grandmaster');
  if (topAiAction.type === 'ACTIVATE_HERO_POWER') {
    const hero = getRealmHero(state, realm);
    const heroDef = HERO_DEFS[state.players[realm].heroId];
    return {
      kind: 'hero_power',
      action: topAiAction,
      fromTile: hero ? { x: hero.x, y: hero.y } : undefined,
      unitId: hero?.id,
      unitType: hero?.type,
      heroPowerName: heroDef.powerName,
    };
  }

  const unacted = state.units.filter((u) => u.owner === realm && !u.acted);
  const enemies = state.units.filter((u) => u.owner !== realm);
  const influence = buildInfluenceMaps(state, realm);
  const candidates: ScoredCandidate[] = [];

  // Precompute bridge/river-aware BFS goal grids once per Sage call (< 0.5ms!)
  const captureGoalCoords = influence.captureTargets.map((ct) => ct.coord);
  const enemyGateCoords: Coord[] = [];
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      const t = state.tiles[y][x];
      if (t.terrain === 'gate' && t.owner && t.owner !== realm) {
        enemyGateCoords.push({ x, y });
      }
    }
  }
  const combatGoalCoords: Coord[] = [
    ...enemies.map((e) => ({ x: e.x, y: e.y })),
    ...enemyGateCoords,
    ...(influence.enemyCitadel ? [influence.enemyCitadel] : []),
  ];
  const distCaptureFoot = computePassableDistGrid(state, captureGoalCoords, 'foot');
  const distCombatFoot = computePassableDistGrid(state, combatGoalCoords, 'foot');
  const distCombatHorse = computePassableDistGrid(state, combatGoalCoords, 'horse');
  const distCombatWheel = computePassableDistGrid(state, combatGoalCoords, 'wheel');
  const distCombatAir = computePassableDistGrid(state, combatGoalCoords, 'air');

  for (const unit of unacted) {
    const def = UNIT_DEFS[unit.type];
    const ownCost = unit.heroId ? 14000 : def.cost;
    const reach = computeReachableTiles(state, unit);
    const isFragile =
      unit.type === 'ballista' ||
      unit.type === 'trebuchet' ||
      unit.type === 'battle_mage' ||
      unit.type === 'sun_cleric';

    let bestForUnit: ScoredCandidate | null = null;
    const consider = (cand: ScoredCandidate) => {
      if (!bestForUnit || cand.score > bestForUnit.score) {
        bestForUnit = cand;
      }
    };

    for (const dest of reach.destinations) {
      const destTile = state.tiles[dest.y][dest.x];
      const tDef = TERRAIN_DEFS[destTile.terrain];
      const inAura = !unit.heroId && isInCommandAura(state, realm, dest);
      const auraBonus = inAura ? weights.auraBonus : 0;

      // Never clog own production building with a healthy unit!
      const blocksOwnProd =
        destTile.owner === realm && Boolean(tDef.recruitsDomain) && unit.hp > 50;
      const prodBlockPenalty = blocksOwnProd ? 280 : 0;

      // 1-Ply enemy counter-threat at `dest`
      const reply = estimateWorstEnemyReplyDamage(state, unit, dest, unit.hp, enemies);
      const lethalExposure = reply.maxSingleHit >= unit.hp || reply.totalThreat >= unit.hp * 1.25;
      const riskScale = unit.heroId ? 2.1 : isFragile ? 1.6 : weights.frontlineRiskScale;
      const threatPenalty =
        (reply.maxSingleHit * 1.35 + (lethalExposure ? weights.lethalPenalty : 0)) * riskScale;

      // A. Capture neutral or enemy property
      if (def.canCapture && tDef.capturable && destTile.owner !== realm) {
        const isCitadel = destTile.terrain === 'citadel';
        const isBarracks = Boolean(tDef.recruitsDomain);
        const alreadyStarted = (destTile.capturePoints ?? MAX_CAPTURE_POINTS) < MAX_CAPTURE_POINTS;
        const capScore =
          (isCitadel ? 1600 : isBarracks ? weights.capturePriority + 100 : weights.capturePriority) +
          (alreadyStarted ? 240 : 0) +
          tDef.defenseStars * 18 -
          (lethalExposure && !isCitadel ? 140 : 0);

        consider({
          score: capScore,
          rec: {
            kind: 'capture',
            action: { type: 'MOVE_AND_CAPTURE', unitId: unit.id, to: dest },
            unitId: unit.id,
            unitType: unit.type,
            fromTile: { x: unit.x, y: unit.y },
            toTile: dest,
            targetTile: dest,
            terrain: destTile.terrain,
          },
        });
      }

      // B. Sun Cleric Heal wounded ally
      const healables = getHealableAllies(state, unit, dest);
      for (const ally of healables) {
        const missing = (ally.tandemPartnerHeroId ? 200 : 100) - ally.hp;
        if (missing < 25) continue;
        const healScore =
          680 +
          missing * 3.5 +
          (ally.heroId ? 220 : 0) +
          tDef.defenseStars * 12 -
          threatPenalty -
          prodBlockPenalty;
        consider({
          score: healScore,
          rec: {
            kind: 'heal',
            action: { type: 'MOVE_AND_HEAL', unitId: unit.id, to: dest, targetUnitId: ally.id },
            unitId: unit.id,
            unitType: unit.type,
            fromTile: { x: unit.x, y: unit.y },
            toTile: dest,
            targetTile: { x: ally.x, y: ally.y },
            targetUnitId: ally.id,
            targetUnitType: ally.type,
          },
        });
      }

      // C. Attack enemy units (with 1-ply survival & 2-unit focus-fire combo!)
      const attackables = getAttackableEnemyUnits(state, unit, dest);
      for (const target of attackables) {
        const preview = computeCombatPreview(state, unit, dest, target);
        const targetCost = target.heroId ? 14000 : UNIT_DEFS[target.type].cost;
        const isKo = preview.attackerDamageExpected >= target.hp;
        const hpAfterCounter = Math.max(0, unit.hp - preview.counterDamageExpected);

        // 1-ply reply AFTER combat (excluding target if we KO'd it!)
        const postCombatReply = estimateWorstEnemyReplyDamage(
          state,
          unit,
          dest,
          hpAfterCounter,
          enemies,
          isKo ? target.id : undefined
        );
        const postLethal =
          hpAfterCounter === 0 ||
          postCombatReply.maxSingleHit >= hpAfterCounter ||
          postCombatReply.totalThreat >= hpAfterCounter * 1.25;

        const dmgDealtValue = (targetCost * Math.min(target.hp, preview.attackerDamageExpected)) / 100;
        const dmgTakenValue = (ownCost * preview.counterDamageExpected) / 100;
        const netTrade = (dmgDealtValue - dmgTakenValue * 1.15) * 0.095;

        const koBonus = isKo ? weights.koBonus + (target.heroId ? 180 : 0) : 0;
        const noCounterBonus = !preview.canCounter ? 110 : 0;
        const critBonus = preview.critLabel ? 75 : 0;

        // 2-Unit Focus-Fire Combo: soften with low/no counter so another ally finishes cleanly!
        const targetHpAfter = Math.max(0, target.hp - preview.attackerDamageExpected);
        const focusFireBonus =
          !isKo &&
          preview.counterDamageExpected <= 25 &&
          canAllyFinishTarget(state, unit.id, target, targetHpAfter, unacted)
            ? weights.focusFireBonus
            : 0;

        const postRiskPenalty =
          (postCombatReply.maxSingleHit * 1.1 + (postLethal ? 210 : 0)) *
          (unit.heroId ? 1.8 : isFragile ? 1.4 : 0.85);

        const attackScore =
          620 +
          netTrade +
          koBonus +
          noCounterBonus +
          critBonus +
          focusFireBonus +
          auraBonus +
          tDef.defenseStars * 14 -
          postRiskPenalty -
          prodBlockPenalty;

        const kind: SageAdviceKind = isKo
          ? 'attack_ko'
          : preview.critLabel
            ? 'attack_crit'
            : 'attack';

        consider({
          score: attackScore,
          rec: {
            kind,
            action: { type: 'MOVE_AND_ATTACK', unitId: unit.id, to: dest, targetUnitId: target.id },
            unitId: unit.id,
            unitType: unit.type,
            fromTile: { x: unit.x, y: unit.y },
            toTile: dest,
            targetTile: { x: target.x, y: target.y },
            targetUnitId: target.id,
            targetUnitType: target.type,
            critLabel: preview.critLabel ?? undefined,
            expectedDamage: preview.attackerDamageExpected,
          },
        });
      }

      // D. Breach enemy Castle Gate
      const gates = getAttackableEnemyGates(state, unit, dest);
      for (const gateCoord of gates) {
        const gateScore =
          weights.gatePriority +
          def.gateDamage * 1.6 +
          auraBonus +
          tDef.defenseStars * 10 -
          threatPenalty * 0.65 -
          prodBlockPenalty;
        consider({
          score: gateScore,
          rec: {
            kind: 'attack_gate',
            action: { type: 'MOVE_AND_ATTACK_GATE', unitId: unit.id, to: dest, gateCoord },
            unitId: unit.id,
            unitType: unit.type,
            fromTile: { x: unit.x, y: unit.y },
            toTile: dest,
            targetTile: gateCoord,
            terrain: 'gate',
          },
        });
      }

      // E. Smart Advance / Cover Positioning (Bridge & River-Aware BFS!)
      const grid =
        def.canCapture && captureGoalCoords.length > 0
          ? distCaptureFoot
          : def.moveType === 'air'
            ? distCombatAir
            : def.moveType === 'wheel'
              ? distCombatWheel
              : def.moveType === 'horse' || def.moveType === 'heavy'
                ? distCombatHorse
                : distCombatFoot;
      const nearestGoalDist = grid[dest.y * state.width + dest.x];
      const startDist = grid[unit.y * state.width + unit.x];

      const progressGain =
        nearestGoalDist < 900 && startDist < 900
          ? (startDist - nearestGoalDist) * weights.progressWeight
          : 0;
      const supplyBonus = destTile.supplyGold && destTile.supplyGold > 0 ? 520 : 0;
      const capturerAdvanceBonus = def.canCapture && captureGoalCoords.length > 0 ? 85 : 0;
      const heroAdvanceBonus = unit.heroId ? 45 : 0;
      const siegeDeferPenalty = isFragile && nearestGoalDist > 4 ? 55 : 0;

      const moveScore =
        380 +
        supplyBonus +
        progressGain +
        capturerAdvanceBonus +
        heroAdvanceBonus +
        auraBonus +
        tDef.defenseStars * 10 -
        (nearestGoalDist < 900 ? nearestGoalDist * 7 : 0) -
        threatPenalty -
        prodBlockPenalty -
        siegeDeferPenalty;

      consider({
        score: moveScore,
        rec: {
          kind: tDef.defenseStars >= 2 ? 'move_cover' : 'move_advance',
          action: { type: 'MOVE_AND_WAIT', unitId: unit.id, to: dest },
          unitId: unit.id,
          unitType: unit.type,
          fromTile: { x: unit.x, y: unit.y },
          toTile: dest,
          terrain: destTile.terrain,
        },
      });
    }

    if (bestForUnit) {
      candidates.push(bestForUnit);
    }
  }

  // Evaluate smart multi-Barracks recruitment
  const recruitCand = chooseSageRecruitment(state, realm);
  if (recruitCand) {
    candidates.push(recruitCand);
  }

  if (candidates.length === 0) {
    // Fallback to Grandmaster if anything unexpected remains
    if (profile && topAiAction.type !== 'END_TURN') {
      return { kind: 'end_turn', action: { type: 'END_TURN' } };
    }
    return { kind: 'end_turn', action: { type: 'END_TURN' } };
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0].rec;
}
