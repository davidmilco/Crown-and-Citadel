import { buildInfluenceMaps } from '@/ai/influence';
import { AI_PROFILES, type AiDifficulty } from '@/ai/profiles';
import { chooseActionForDifficulty } from '@/ai/tacticalAI';
import { HERO_DEFS } from '@/data/heroes';
import { MAX_CAPTURE_POINTS, TERRAIN_DEFS } from '@/data/terrain';
import { UNIT_DEFS } from '@/data/units';
import type { MissionObjective } from '@/engine/campaign';
import {
  computeCombatPreview,
  getAttackableEnemyGates,
  getAttackableEnemyUnits,
  getHealableAllies,
} from '@/engine/combat';
import { getRealmHero, isInCommandAura, manhattan } from '@/engine/heroes';
import {
  computeReachableTiles,
  getLoadableTransports,
  getMountableTandemSisters,
  getUnloadableTiles,
  getUnitAt,
  type ReachableMap,
} from '@/engine/pathfinding';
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
  | 'load_transport'
  | 'unload_transport'
  | 'mount_tandem'
  | 'retreat_heal'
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
  /** Secondary target tile (enemy to strike, ally to heal, gate to breach, transport/drop tile) */
  targetTile?: Coord;
  unitId?: string;
  unitType?: UnitTypeId;
  targetUnitId?: string;
  targetUnitType?: UnitTypeId;
  targetHeroName?: string;
  recruitUnitType?: UnitTypeId;
  terrain?: TerrainType;
  heroPowerName?: string;
  critLabel?: string;
  expectedDamage?: number;
}

/**
 * Sage Mode eligibility gate (Patch 7.8.6):
 * Enabled across Acts I, II (Vanguard & Bulwark), and III (Vanguard & Bulwark)
 * on Squire difficulty, while keeping Tutorial & War Academy Puzzles separate.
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
  return (
    missionId.startsWith('act1_') ||
    missionId.startsWith('act2a_') ||
    missionId.startsWith('act2b_') ||
    missionId.startsWith('act3a_') ||
    missionId.startsWith('act3b_')
  );
}

interface ScoredCandidate {
  rec: SageRecommendation;
  score: number;
}

interface EnemyThreatEntry {
  enemy: Unit;
  reach: ReachableMap;
  minRange: number;
  maxRange: number;
}

/**
 * Precomputes exact legal movement tiles for every enemy unit once per Sage tap (< 4ms),
 * eliminating phantom fear of enemies trapped behind rivers, oceans, or Castle Walls.
 */
function buildEnemyThreatCache(state: GameState, enemies: Unit[]): EnemyThreatEntry[] {
  const cache: EnemyThreatEntry[] = [];
  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const def = UNIT_DEFS[enemy.type];
    cache.push({
      enemy,
      reach: computeReachableTiles(state, enemy),
      minRange: def.minRange,
      maxRange: def.maxRange,
    });
  }
  return cache;
}

/**
 * Multi-source BFS distance grid that respects impassable rivers, mountains, oceans, and walls
 * across all movement types (`foot`, `horse`, `wheel`, `air`, `ship`, `lander`).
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
      const isEnemyGate =
        moveType !== 'ship' &&
        moveType !== 'lander' &&
        tile.terrain === 'gate' &&
        tile.owner &&
        tile.owner !== state.activeRealm;
      if (cost === null && !isEnemyGate) continue;
      dist[ni] = nextDist;
      queue.push(ni);
    }
  }

  return dist;
}

/**
 * Exact 1-ply counter-threat evaluator using cached enemy reachability.
 * Only counts enemies that can genuinely reach an attack tile against `dest`.
 */
function estimateExactEnemyReplyDamage(
  state: GameState,
  unit: Unit,
  dest: Coord,
  remainingHp: number,
  threatCache: EnemyThreatEntry[],
  excludeEnemyId?: string
): { maxSingleHit: number; totalThreat: number; attackers: number } {
  if (remainingHp <= 0) return { maxSingleHit: 0, totalThreat: 0, attackers: 0 };

  const simUnit: Unit = { ...unit, x: dest.x, y: dest.y, hp: remainingHp };
  let maxSingleHit = 0;
  let totalThreat = 0;
  let attackers = 0;

  for (const entry of threatCache) {
    const { enemy, reach, minRange, maxRange } = entry;
    if (enemy.id === excludeEnemyId || enemy.hp <= 0) continue;

    // Quick bounding check before scanning reachable destinations
    const eDef = UNIT_DEFS[enemy.type];
    const rawDist = manhattan(enemy, dest);
    if (rawDist > (minRange > 1 ? 0 : eDef.move) + maxRange) continue;

    let bestAttackFrom: Coord | null = null;
    if (minRange > 1) {
      // Indirect ranged units cannot move and fire on the same turn
      if (rawDist >= minRange && rawDist <= maxRange) {
        bestAttackFrom = { x: enemy.x, y: enemy.y };
      }
    } else {
      // Direct attackers must actually reach a tile within [minRange..maxRange] of `dest`
      for (const d of reach.destinations) {
        const distFromD = manhattan(d, dest);
        if (distFromD >= minRange && distFromD <= maxRange) {
          bestAttackFrom = d;
          break;
        }
      }
    }

    if (!bestAttackFrom) continue;

    const preview = computeCombatPreview(state, enemy, bestAttackFrom, simUnit);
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

function isShrineTerrain(terrain: TerrainType): boolean {
  return terrain === 'war_shrine' || terrain === 'aegis_shrine' || terrain === 'sun_shrine';
}

/**
 * Smart multi-domain recruitment planner (Barracks, Aeries & Harbors) for Sage Mode.
 */
function chooseSageRecruitment(
  state: GameState,
  realm: RealmId,
  objective?: MissionObjective
): ScoredCandidate | null {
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
  const enemyNaval = enemies.filter((u) => UNIT_DEFS[u.type].domain === 'naval').length;
  const alliedLongships = allies.filter((u) => u.type === 'longship').length;
  const enemyHeavy = enemies.filter(
    (u) => u.type === 'knights' || u.type === 'war_golem' || u.type === 'hero_paladin'
  ).length;
  const alliedAntiAir = allies.filter(
    (u) => u.type === 'battle_mage' || u.type === 'wind_drakes' || u.type === 'war_galley'
  ).length;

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

  // 1. Air & Naval domain recruitment when rich or when naval control / island ferry is needed
  for (const prod of freeProducers) {
    if (prod.domain === 'air' && canAfford('gryphon_riders')) {
      const unitType: UnitTypeId = canAfford('dragon')
        ? 'dragon'
        : enemyAir >= 2 && canAfford('wind_drakes')
          ? 'wind_drakes'
          : 'gryphon_riders';
      return {
        score: 765,
        rec: {
          kind: 'recruit',
          action: { type: 'RECRUIT', barracksCoord: prod.coord, unitType },
          fromTile: prod.coord,
          recruitUnitType: unitType,
          terrain: prod.terrain,
        },
      };
    }

    if (prod.domain === 'naval') {
      let navalPick: UnitTypeId | null = null;
      let navalPriority = 735;
      if (canAfford('galleon')) {
        navalPick = 'galleon';
        navalPriority = 785;
      } else if ((enemyNaval > 0 || enemyAir > 0) && canAfford('war_galley')) {
        navalPick = 'war_galley';
        navalPriority = 755;
      } else if (enemyNaval > 0 && canAfford('sea_serpent')) {
        navalPick = 'sea_serpent';
        navalPriority = 750;
      } else if (
        unclaimedProperties > 0 &&
        alliedLongships === 0 &&
        capturers > 0 &&
        canAfford('longship')
      ) {
        navalPick = 'longship';
        navalPriority = 720;
      }
      if (navalPick) {
        return {
          score: navalPriority,
          rec: {
            kind: 'recruit',
            action: { type: 'RECRUIT', barracksCoord: prod.coord, unitType: navalPick },
            fromTile: prod.coord,
            recruitUnitType: navalPick,
            terrain: prod.terrain,
          },
        };
      }
    }
  }

  // 2. Land Barracks recruitment
  const landProducers = freeProducers.filter((p) => p.domain === 'land');
  if (landProducers.length === 0) return null;
  const bestBarracks = landProducers[0];

  const isSurvive = objective?.type === 'survive_turns';
  const isGateBreach = objective?.type === 'breach_all_gates';
  const desiredCapturers = isSurvive
    ? 1
    : Math.min(4, Math.max(2, Math.ceil(unclaimedProperties / 2)));

  let unitType: UnitTypeId | null = null;
  let priority = 660;

  if (state.turn <= 2 && landProducers.length >= 2 && capturers < desiredCapturers) {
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
    unitType =
      canAfford('pikemen') && enemyHeavy > 0
        ? 'pikemen'
        : canAfford('swordsmen')
          ? 'swordsmen'
          : null;
    priority = 720;
  } else if (canAfford('war_golem')) {
    unitType = 'war_golem';
    priority = 775;
  } else if (isGateBreach && canAfford('trebuchet')) {
    unitType = 'trebuchet';
    priority = 760;
  } else if (enemyAir > 0 && alliedAntiAir < enemyAir && canAfford('battle_mage')) {
    unitType = 'battle_mage';
    priority = 745;
  } else if (canAfford('knights')) {
    unitType = 'knights';
    priority = 740;
  } else if ((woundedAllies >= 2 || isSurvive) && clerics === 0 && canAfford('sun_cleric')) {
    unitType = 'sun_cleric';
    priority = 715;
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
 * Evaluates all legal actions across all unacted units with exact cached enemy reachability,
 * 2-unit focus-fire combos, naval & transport logistics, retreat-to-heal discipline,
 * and mission-objective awareness.
 */
export function computeSageAdvice(
  state: GameState,
  weights: SageWeights = DEFAULT_SAGE_WEIGHTS,
  objective?: MissionObjective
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
  const threatCache = buildEnemyThreatCache(state, enemies);
  const candidates: ScoredCandidate[] = [];

  const isSurvive = objective?.type === 'survive_turns';
  const isSlayHero = objective?.type === 'slay_hero';
  const isBreachGates = objective?.type === 'breach_all_gates';
  const isCaptureShrines = objective?.type === 'capture_shrines';

  // Collect objective-specific goal coordinates
  const captureGoalCoords: Coord[] = [];
  const shrineGoalCoords: Coord[] = [];
  const enemyGateCoords: Coord[] = [];
  const shoalGoalCoords: Coord[] = [];

  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      const t = state.tiles[y][x];
      if (t.terrain === 'gate' && t.owner && t.owner !== realm) {
        enemyGateCoords.push({ x, y });
      }
      if (TERRAIN_DEFS[t.terrain].capturable && t.owner !== realm) {
        captureGoalCoords.push({ x, y });
        if (isShrineTerrain(t.terrain)) {
          shrineGoalCoords.push({ x, y });
        }
      }
      if (t.terrain === 'shoal') {
        shoalGoalCoords.push({ x, y });
      }
    }
  }

  const primaryCaptureGoals =
    isCaptureShrines && shrineGoalCoords.length > 0 ? shrineGoalCoords : captureGoalCoords;

  const enemyHero = enemies.find((e) => Boolean(e.heroId));
  const combatGoalCoords: Coord[] = isSlayHero && enemyHero
    ? [{ x: enemyHero.x, y: enemyHero.y }]
    : isBreachGates && enemyGateCoords.length > 0
      ? enemyGateCoords
      : [
          ...enemies.map((e) => ({ x: e.x, y: e.y })),
          ...enemyGateCoords,
          ...(influence.enemyCitadel ? [influence.enemyCitadel] : []),
        ];

  const distCaptureFoot = computePassableDistGrid(state, primaryCaptureGoals, 'foot');
  const distCombatFoot = computePassableDistGrid(state, combatGoalCoords, 'foot');
  const distCombatHorse = computePassableDistGrid(state, combatGoalCoords, 'horse');
  const distCombatWheel = computePassableDistGrid(state, combatGoalCoords, 'wheel');
  const distCombatAir = computePassableDistGrid(state, combatGoalCoords, 'air');

  // Filter shoal goals for loaded transports to ONLY shoals near unclaimed/enemy targets!
  const enemyShoalGoals = shoalGoalCoords.filter((s) => {
    const dCap = distCaptureFoot[s.y * state.width + s.x];
    const dCom = distCombatFoot[s.y * state.width + s.x];
    return dCap <= 5 || dCom <= 5;
  });
  const navalCombatGoals: Coord[] = [
    ...enemies.map((e) => ({ x: e.x, y: e.y })),
    ...(enemyShoalGoals.length > 0 ? enemyShoalGoals : shoalGoalCoords),
  ];
  const distCombatShip = computePassableDistGrid(state, navalCombatGoals, 'ship');
  const distCombatLander = computePassableDistGrid(
    state,
    enemyShoalGoals.length > 0 ? enemyShoalGoals : navalCombatGoals,
    'lander'
  );

  // Empty-transport pickup & stranded-capturer rendezvous grids (fixes island-hopping in Act II-A!)
  const strandedCapturers = state.units.filter(
    (u) =>
      u.owner === realm &&
      UNIT_DEFS[u.type].canCapture &&
      !u.heroId &&
      distCaptureFoot[u.y * state.width + u.x] >= 900
  );
  const emptyTransports = state.units.filter(
    (u) =>
      u.owner === realm &&
      UNIT_DEFS[u.type].transportCapacity > 0 &&
      (!u.cargo || u.cargo.length === 0)
  );
  const pickupGoalsForLander: Coord[] = strandedCapturers.map((u) => ({ x: u.x, y: u.y }));
  const distPickupLander = computePassableDistGrid(state, pickupGoalsForLander, 'lander');
  const distPickupAir = computePassableDistGrid(state, pickupGoalsForLander, 'air');
  const rendezvousFootGoals: Coord[] = [
    ...emptyTransports.map((t) => ({ x: t.x, y: t.y })),
    ...shoalGoalCoords.filter((s) => {
      // Home-island shoals reachable by our stranded capturers
      return strandedCapturers.some((c) => manhattan(c, s) <= 8);
    }),
  ];
  const distRendezvousFoot = computePassableDistGrid(state, rendezvousFootGoals, 'foot');

  // Friendly citadel for defensive anchoring during survive_turns missions
  let ownCitadel: Coord | null = null;
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      if (state.tiles[y][x].terrain === 'citadel' && state.tiles[y][x].owner === realm) {
        ownCitadel = { x, y };
      }
    }
  }

  for (const unit of unacted) {
    const def = UNIT_DEFS[unit.type];
    const ownCost = unit.heroId ? 14000 : def.cost;
    const reach = computeReachableTiles(state, unit);
    const isFragile =
      unit.type === 'ballista' ||
      unit.type === 'trebuchet' ||
      unit.type === 'battle_mage' ||
      unit.type === 'sun_cleric';
    const isHighValueWounded = (Boolean(unit.heroId) || ownCost >= 6000) && unit.hp <= 40;

    let bestForUnit: ScoredCandidate | null = null;
    const consider = (cand: ScoredCandidate) => {
      if (!bestForUnit || cand.score > bestForUnit.score) {
        bestForUnit = cand;
      }
    };

    // T0. Mona's Arcane Ride-Along Mastery: mount Wren, Percy, or Tilly into a 200 HP Tandem Hero!
    if (unit.heroId === 'mona') {
      const mountableSisters = getMountableTandemSisters(state, unit, reach);
      for (const sister of mountableSisters) {
        const sisterBonus =
          sister.heroId === 'percy' ? 60 : sister.heroId === 'tilly' ? 50 : 35;
        consider({
          score: 1220 + sisterBonus,
          rec: {
            kind: 'mount_tandem',
            action: { type: 'MOUNT_TANDEM', unitId: unit.id, carrierId: sister.id },
            unitId: unit.id,
            unitType: unit.type,
            fromTile: { x: unit.x, y: unit.y },
            toTile: { x: sister.x, y: sister.y },
            targetTile: { x: sister.x, y: sister.y },
            targetUnitId: sister.id,
            targetUnitType: sister.type,
            targetHeroName: sister.heroId ? HERO_DEFS[sister.heroId].name : undefined,
          },
        });
      }
    }

    // T1. Load foot capturer into an adjacent/reachable transport when targets are across water or far
    if (def.canCapture && !unit.heroId && primaryCaptureGoals.length > 0) {
      const startFootDist = distCaptureFoot[unit.y * state.width + unit.x];
      if (startFootDist >= 900 || startFootDist > 6) {
        const loadables = getLoadableTransports(state, unit, reach);
        for (const tr of loadables) {
          consider({
            score: startFootDist >= 900 ? 790 : 620,
            rec: {
              kind: 'load_transport',
              action: { type: 'LOAD_INTO_TRANSPORT', unitId: unit.id, transportId: tr.id },
              unitId: unit.id,
              unitType: unit.type,
              fromTile: { x: unit.x, y: unit.y },
              toTile: { x: tr.x, y: tr.y },
              targetTile: { x: tr.x, y: tr.y },
              targetUnitId: tr.id,
              targetUnitType: tr.type,
            },
          });
        }
      }
    }

    for (const dest of reach.destinations) {
      const destTile = state.tiles[dest.y][dest.x];
      const tDef = TERRAIN_DEFS[destTile.terrain];
      const inAura = !unit.heroId && isInCommandAura(state, realm, dest);
      const auraBonus = inAura ? weights.auraBonus : 0;

      // Never clog own production building with a healthy unit!
      const blocksOwnProd =
        destTile.owner === realm && Boolean(tDef.recruitsDomain) && unit.hp > 50;
      const prodBlockPenalty = blocksOwnProd ? 280 : 0;

      // Exact 1-ply enemy counter-threat at `dest`
      const reply = estimateExactEnemyReplyDamage(state, unit, dest, unit.hp, threatCache);
      const lethalExposure = reply.maxSingleHit >= unit.hp || reply.totalThreat >= unit.hp * 1.25;
      const surviveRiskMult = isSurvive ? 1.35 : 1.0;
      const riskScale =
        (unit.heroId ? 2.1 : isFragile ? 1.6 : weights.frontlineRiskScale) * surviveRiskMult;
      const threatPenalty =
        (reply.maxSingleHit * 1.35 + (lethalExposure ? weights.lethalPenalty : 0)) * riskScale;

      // T2. Unload cargo from a loaded transport near unclaimed properties or enemy islands
      if (unit.cargo && unit.cargo.length > 0) {
        const transportDistToCap = distCaptureFoot[unit.y * state.width + unit.x];
        for (const cargo of unit.cargo) {
          const dropTiles = getUnloadableTiles(state, unit, dest, cargo);
          for (const drop of dropTiles) {
            const dropDistToCap = distCaptureFoot[drop.y * state.width + drop.x];
            const dropDistToCom = distCombatFoot[drop.y * state.width + drop.x];
            const reachesNewIsland =
              (dropDistToCap < 900 && dropDistToCap <= 5 && dropDistToCap < transportDistToCap) ||
              (dropDistToCom < 900 && dropDistToCom <= 4);
            if (reachesNewIsland) {
              const unloadScore =
                900 - Math.min(dropDistToCap, dropDistToCom) * 25 - threatPenalty * 0.5;
              consider({
                score: unloadScore,
                rec: {
                  kind: 'unload_transport',
                  action: {
                    type: 'MOVE_AND_UNLOAD',
                    unitId: unit.id,
                    to: dest,
                    cargoUnitId: cargo.id,
                    unloadTo: drop,
                  },
                  unitId: unit.id,
                  unitType: unit.type,
                  fromTile: { x: unit.x, y: unit.y },
                  toTile: dest,
                  targetTile: drop,
                  targetUnitId: cargo.id,
                  targetUnitType: cargo.type,
                  terrain: state.tiles[drop.y][drop.x].terrain,
                },
              });
            }
          }
        }
      }

      // A. Capture neutral or enemy property
      if (def.canCapture && tDef.capturable && destTile.owner !== realm) {
        const isCitadel = destTile.terrain === 'citadel';
        const isBarracks = Boolean(tDef.recruitsDomain);
        const isShrine = isShrineTerrain(destTile.terrain);
        const alreadyStarted = (destTile.capturePoints ?? MAX_CAPTURE_POINTS) < MAX_CAPTURE_POINTS;
        const shrineBonus = isCaptureShrines && isShrine ? 320 : isShrine ? 90 : 0;
        const capScore =
          (isCitadel ? 1600 : isBarracks ? weights.capturePriority + 100 : weights.capturePriority) +
          shrineBonus +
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
          (isSurvive ? 160 : 0) +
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

      // C. Attack enemy units (with exact 1-ply survival, focus-fire combos & slay_hero priority!)
      const attackables = getAttackableEnemyUnits(state, unit, dest);
      for (const target of attackables) {
        const preview = computeCombatPreview(state, unit, dest, target);
        const targetCost = target.heroId ? 14000 : UNIT_DEFS[target.type].cost;
        const isKo = preview.attackerDamageExpected >= target.hp;
        const hpAfterCounter = Math.max(0, unit.hp - preview.counterDamageExpected);

        const postCombatReply = estimateExactEnemyReplyDamage(
          state,
          unit,
          dest,
          hpAfterCounter,
          threatCache,
          isKo ? target.id : undefined
        );
        const postLethal =
          hpAfterCounter === 0 ||
          postCombatReply.maxSingleHit >= hpAfterCounter ||
          postCombatReply.totalThreat >= hpAfterCounter * 1.25;

        const dmgDealtValue = (targetCost * Math.min(target.hp, preview.attackerDamageExpected)) / 100;
        const dmgTakenValue = (ownCost * preview.counterDamageExpected) / 100;
        const netTrade = (dmgDealtValue - dmgTakenValue * 1.15) * 0.095;

        const slayHeroBonus = isSlayHero && target.heroId ? 420 : 0;
        const koBonus = isKo ? weights.koBonus + (target.heroId ? 180 : 0) : 0;
        const noCounterBonus = !preview.canCounter ? 110 : 0;
        const critBonus = preview.critLabel ? 75 : 0;

        const targetHpAfter = Math.max(0, target.hp - preview.attackerDamageExpected);
        const focusFireBonus =
          !isKo &&
          preview.counterDamageExpected <= 25 &&
          canAllyFinishTarget(state, unit.id, target, targetHpAfter, unacted)
            ? weights.focusFireBonus
            : 0;

        const postRiskPenalty =
          (postCombatReply.maxSingleHit * 1.1 + (postLethal ? 210 : 0)) *
          (unit.heroId ? 1.8 : isFragile ? 1.4 : 0.85) *
          surviveRiskMult;

        const attackScore =
          620 +
          netTrade +
          slayHeroBonus +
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
          (isBreachGates ? 320 : 0) +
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

      // E. Retreat-to-Heal for critically wounded high-value units (<= 40 HP)
      const isFriendlyHealTile =
        destTile.owner === realm && tDef.healsDomain === def.domain && !blocksOwnProd;
      if (isHighValueWounded && isFriendlyHealTile && !lethalExposure) {
        const retreatScore = 735 + (unit.heroId ? 140 : 0) + tDef.defenseStars * 15 - reply.maxSingleHit;
        consider({
          score: retreatScore,
          rec: {
            kind: 'retreat_heal',
            action: { type: 'MOVE_AND_WAIT', unitId: unit.id, to: dest },
            unitId: unit.id,
            unitType: unit.type,
            fromTile: { x: unit.x, y: unit.y },
            toTile: dest,
            terrain: destTile.terrain,
          },
        });
      }

      // F. Smart Advance / Cover Positioning (Terrain, Naval & Island-Ferry Aware BFS!)
      const isEmptyTransport =
        def.transportCapacity > 0 && (!unit.cargo || unit.cargo.length === 0);
      const isLoadedTransport =
        def.transportCapacity > 0 && Boolean(unit.cargo && unit.cargo.length > 0);
      const isStrandedCapturer =
        def.canCapture && !unit.heroId && distCaptureFoot[unit.y * state.width + unit.x] >= 900;

      const grid =
        isEmptyTransport && pickupGoalsForLander.length > 0
          ? def.moveType === 'air'
            ? distPickupAir
            : distPickupLander
          : isLoadedTransport
            ? def.moveType === 'air'
              ? distCombatAir
              : distCombatLander
            : isStrandedCapturer && rendezvousFootGoals.length > 0
              ? distRendezvousFoot
              : def.canCapture && primaryCaptureGoals.length > 0 && !isSurvive
                ? distCaptureFoot
                : def.moveType === 'air'
                  ? distCombatAir
                  : def.moveType === 'ship'
                    ? distCombatShip
                    : def.moveType === 'lander'
                      ? distCombatLander
                      : def.moveType === 'wheel'
                        ? distCombatWheel
                        : def.moveType === 'horse' || def.moveType === 'heavy'
                          ? distCombatHorse
                          : distCombatFoot;
      const nearestGoalDist = grid[dest.y * state.width + dest.x];
      const startDist = grid[unit.y * state.width + unit.x];

      const effectiveProgressWeight = isSurvive
        ? weights.progressWeight * 0.35
        : weights.progressWeight;
      const progressGain =
        nearestGoalDist < 900 && startDist < 900
          ? (startDist - nearestGoalDist) * effectiveProgressWeight
          : 0;

      // On survive_turns missions, reward holding strong defensive tiles near our Citadel
      const surviveAnchorBonus =
        isSurvive && ownCitadel
          ? Math.max(0, 6 - manhattan(dest, ownCitadel)) * 18 + tDef.defenseStars * 18
          : 0;

      const supplyBonus = destTile.supplyGold && destTile.supplyGold > 0 ? 520 : 0;
      const capturerAdvanceBonus =
        !isSurvive && def.canCapture && primaryCaptureGoals.length > 0 ? 85 : 0;
      const heroAdvanceBonus = unit.heroId ? 45 : 0;
      const siegeDeferPenalty = isFragile && nearestGoalDist > 4 ? 55 : 0;

      const moveScore =
        380 +
        supplyBonus +
        progressGain +
        surviveAnchorBonus +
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

  // Evaluate smart multi-domain recruitment
  const recruitCand = chooseSageRecruitment(state, realm, objective);
  if (recruitCand) {
    candidates.push(recruitCand);
  }

  if (candidates.length === 0) {
    if (profile && topAiAction.type !== 'END_TURN') {
      return { kind: 'end_turn', action: { type: 'END_TURN' } };
    }
    return { kind: 'end_turn', action: { type: 'END_TURN' } };
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0].rec;
}
