import {
  awardHeroXp,
  CHRONICLES_HERO_BOOKS,
  CHRONICLES_HERO_ORDER,
  CHRONICLES_SKILLS,
  CHRONICLES_TERRAIN_INFO,
  ensureChroniclesProgressRoster,
  getHeroClassName,
  getHeroPromotionTier,
  getUnlockedSkillsForHero,
  promoteChroniclesHero,
} from '@/engine/chronicles/roster';
import type {
  ChroniclesBattleDef,
  ChroniclesBattleState,
  ChroniclesCoord,
  ChroniclesCutawayHit,
  ChroniclesLevelUpEvent,
  ChroniclesProgress,
  ChroniclesTerrain,
  ChroniclesTile,
  ChroniclesUnit,
  SkillAreaShape,
} from '@/engine/chronicles/types';

const TILE_CHAR_MAP: Record<string, ChroniclesTerrain> = {
  '.': 'plains',
  '=': 'road',
  'B': 'bridge',
  'f': 'woods',
  'T': 'woods',
  'h': 'hill',
  '^': 'hill',
  'r': 'ruins',
  'R': 'ruins',
  'H': 'shrine',
  'S': 'shrine',
  '~': 'water',
  '#': 'wall',
};

const DIRS: ChroniclesCoord[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

export function chroniclesManhattan(a: ChroniclesCoord, b: ChroniclesCoord): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function nextRand(rngState: number): { value: number; nextState: number } {
  const nextState = (Math.imul(rngState, 1664525) + 1013904223) >>> 0;
  return { value: nextState / 0x100000000, nextState };
}

export function getEffectiveAgi(u: ChroniclesUnit): number {
  return Math.max(1, u.agi + (u.agiMod ?? 0));
}

export function getEffectiveMov(u: ChroniclesUnit): number {
  return Math.max(2, u.mov + (u.movMod ?? 0));
}

export function getEffectiveAtk(u: ChroniclesUnit): number {
  return Math.max(1, Math.round(u.atk * (1 + (u.atkBuffPct ?? 0) / 100)));
}

export function getEffectiveDef(u: ChroniclesUnit): number {
  return Math.max(0, Math.round(u.def * (1 + (u.defBuffPct ?? 0) / 100)));
}

/**
 * Builds the Agility Initiative Queue for a round (highest AGI acts first).
 */
export function buildTurnQueue(units: ChroniclesUnit[]): string[] {
  return [...units]
    .filter((u) => u.hp > 0 && !u.actedThisRound)
    .sort((a, b) => {
      const agiDiff = getEffectiveAgi(b) - getEffectiveAgi(a);
      if (agiDiff !== 0) return agiDiff;
      if (a.faction !== b.faction) return a.faction === 'party' ? -1 : 1;
      return a.id.localeCompare(b.id);
    })
    .map((u) => u.id);
}

/**
 * Instantiates a fresh Chronicles Battle at 100% HP and 100% MP for all deployed heroes.
 */
export function createChroniclesBattleState(
  def: ChroniclesBattleDef,
  progress: ChroniclesProgress,
  seed = 10001
): ChroniclesBattleState {
  const height = def.grid.length;
  const width = def.grid[0].length;
  const tiles: ChroniclesTile[][] = def.grid.map((row, y) =>
    row.split('').map((ch, x) => ({
      x,
      y,
      terrain: TILE_CHAR_MAP[ch] ?? 'plains',
    }))
  );

  const safeProgress = ensureChroniclesProgressRoster(progress);
  const maxDeploy = Math.min(def.maxPartySize, def.partySpawns.length);
  const unlockedHeroes = CHRONICLES_HERO_ORDER.filter(
    (hid) => CHRONICLES_HERO_BOOKS[hid].joinsAtBattle <= def.number
  );

  // Respect player's chosen activeLineup (Kaelen always leads, plus debut hero joins automatically!)
  let eligibleHeroes: typeof unlockedHeroes;
  if (safeProgress.activeLineup && safeProgress.activeLineup.length > 0) {
    const picked = new Set<typeof unlockedHeroes[number]>(['kaelen']);
    // Ensure any hero debuting in this exact battle is deployed!
    for (const hid of unlockedHeroes) {
      if (CHRONICLES_HERO_BOOKS[hid].joinsAtBattle === def.number) picked.add(hid);
    }
    for (const hid of safeProgress.activeLineup) {
      if (picked.size >= maxDeploy) break;
      if (unlockedHeroes.includes(hid)) picked.add(hid);
    }
    for (const hid of unlockedHeroes) {
      if (picked.size >= maxDeploy) break;
      picked.add(hid);
    }
    eligibleHeroes = Array.from(picked).slice(0, maxDeploy);
  } else {
    eligibleHeroes = unlockedHeroes.slice(0, maxDeploy);
  }

  const units: ChroniclesUnit[] = [];
  eligibleHeroes.forEach((hid, idx) => {
    const book = CHRONICLES_HERO_BOOKS[hid];
    let member = safeProgress.roster[hid];
    // Auto-scale newly joining late-act / Book II / Book III heroes up to battle readiness if untouched at Lv 1
    if (book.joinsAtBattle > 1 && member.level === 1 && member.xp === 0 && def.recommendedLevel > 2) {
      const levelsNeeded = Math.max(0, def.recommendedLevel - 2);
      if (levelsNeeded > 0) {
        const catchup = awardHeroXp(member, levelsNeeded * 100, seed + hid.length * 131);
        member = catchup.updated;
      }
      if (member.level >= 10 && getHeroPromotionTier(member) < 1) {
        member = promoteChroniclesHero(member);
      }
      if (member.level >= 30 && getHeroPromotionTier(member) < 2) {
        member = promoteChroniclesHero(member);
      }
    }
    const tier = getHeroPromotionTier(member);
    const spawn = def.partySpawns[idx];
    units.push({
      id: `hero-${hid}`,
      name: book.name,
      faction: 'party',
      heroId: hid,
      isLeader: book.isLeader,
      className: getHeroClassName(book, member),
      portraitUrl: book.portraitUrl,
      accentColor: book.accentColor,
      level: member.level,
      xp: member.xp,
      promoted: member.promoted,
      promotionTier: tier,
      flying: book.flying,
      amphibious: book.amphibious,
      hp: member.maxHp,
      maxHp: member.maxHp,
      mp: member.maxMp,
      maxMp: member.maxMp,
      atk: member.atk,
      def: member.def,
      agi: member.agi,
      mov: member.mov,
      minRange: book.minRange,
      maxRange: book.maxRange,
      skills: getUnlockedSkillsForHero(hid, member.level, member.promoted, tier),
      x: spawn.x,
      y: spawn.y,
      actedThisRound: false,
    });
  });

  for (const e of def.enemies) {
    units.push({
      id: e.id,
      name: e.name,
      faction: 'enemy',
      enemyArchetype: e.archetype,
      isBoss: e.isBoss,
      className: e.className,
      portraitUrl: e.portraitUrl,
      accentColor: e.accentColor,
      level: e.level,
      xp: 0,
      flying: e.flying,
      amphibious: e.amphibious,
      hp: e.hp,
      maxHp: e.hp,
      mp: e.mp,
      maxMp: e.mp,
      atk: e.atk,
      def: e.def,
      agi: e.agi,
      mov: e.mov,
      minRange: e.minRange,
      maxRange: e.maxRange,
      skills: [...e.skills],
      x: e.x,
      y: e.y,
      actedThisRound: false,
    });
  }

  const turnQueue = buildTurnQueue(units);
  return {
    battleId: def.id,
    book: def.book ?? (def.number <= 25 ? 1 : def.number <= 50 ? 2 : 3),
    act: def.act,
    biome: def.biome,
    recommendedLevel: def.recommendedLevel,
    softCapLevel: def.softCapLevel,
    objective: def.objective,
    surviveRounds: def.surviveRounds,
    seizeCoord: def.seizeCoord ? { ...def.seizeCoord } : undefined,
    chests: (def.chests ?? []).map((c) => ({ ...c, opened: false })),
    title: def.title,
    backdropUrl: def.backdropUrl,
    width,
    height,
    tiles,
    units,
    round: 1,
    turnQueue,
    activeUnitId: turnQueue[0] ?? null,
    rngState: seed >>> 0,
    status: 'active',
    log: [`Round 1 — ${def.title} begins!`],
    lastCutaway: null,
    cutawaySeq: 1,
  };
}

/**
 * Computes reachable tiles for a Chronicles unit (BFS / Dijkstra respecting flying & blocking enemies).
 */
export function computeChroniclesReachable(
  state: ChroniclesBattleState,
  unit: ChroniclesUnit
): ChroniclesCoord[] {
  const maxMov = getEffectiveMov(unit);
  const startKey = `${unit.x},${unit.y}`;
  const costByKey = new Map<string, number>([[startKey, 0]]);
  const queue: Array<{ x: number; y: number; cost: number }> = [
    { x: unit.x, y: unit.y, cost: 0 },
  ];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift()!;
    const curKey = `${cur.x},${cur.y}`;
    if (cur.cost > (costByKey.get(curKey) ?? Infinity)) continue;

    for (const d of DIRS) {
      const nx = cur.x + d.x;
      const ny = cur.y + d.y;
      if (nx < 0 || ny < 0 || nx >= state.width || ny >= state.height) continue;
      const tile = state.tiles[ny][nx];
      const stepCost = unit.flying
        ? tile.terrain === 'wall'
          ? null
          : 1
        : unit.amphibious && tile.terrain === 'water'
          ? 1
          : CHRONICLES_TERRAIN_INFO[tile.terrain].moveCost;
      if (stepCost === null) continue;

      const occ = state.units.find((u) => u.hp > 0 && u.x === nx && u.y === ny);
      if (occ && occ.faction !== unit.faction) continue;

      const nextCost = cur.cost + stepCost;
      if (nextCost > maxMov) continue;
      const nKey = `${nx},${ny}`;
      if (nextCost < (costByKey.get(nKey) ?? Infinity)) {
        costByKey.set(nKey, nextCost);
        queue.push({ x: nx, y: ny, cost: nextCost });
      }
    }
  }

  const out: ChroniclesCoord[] = [];
  for (const key of costByKey.keys()) {
    const [xs, ys] = key.split(',');
    const x = Number(xs);
    const y = Number(ys);
    const occ = state.units.find((u) => u.hp > 0 && u.x === x && u.y === y);
    if (!occ || occ.id === unit.id) {
      out.push({ x, y });
    }
  }
  return out;
}

/**
 * Reconstructs the shortest legal tile-by-tile path from `unit`'s current position to `dest`.
 */
export function findChroniclesPath(
  state: ChroniclesBattleState,
  unit: ChroniclesUnit,
  dest: ChroniclesCoord
): ChroniclesCoord[] {
  if (unit.x === dest.x && unit.y === dest.y) return [{ x: unit.x, y: unit.y }];
  const maxMov = getEffectiveMov(unit);
  const startKey = `${unit.x},${unit.y}`;
  const costByKey = new Map<string, number>([[startKey, 0]]);
  const parentByKey = new Map<string, string | null>([[startKey, null]]);
  const queue: Array<{ x: number; y: number; cost: number }> = [
    { x: unit.x, y: unit.y, cost: 0 },
  ];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift()!;
    const curKey = `${cur.x},${cur.y}`;
    if (cur.x === dest.x && cur.y === dest.y) break;
    if (cur.cost > (costByKey.get(curKey) ?? Infinity)) continue;

    for (const d of DIRS) {
      const nx = cur.x + d.x;
      const ny = cur.y + d.y;
      if (nx < 0 || ny < 0 || nx >= state.width || ny >= state.height) continue;
      const tile = state.tiles[ny][nx];
      const stepCost = unit.flying
        ? tile.terrain === 'wall'
          ? null
          : 1
        : unit.amphibious && tile.terrain === 'water'
          ? 1
          : CHRONICLES_TERRAIN_INFO[tile.terrain].moveCost;
      if (stepCost === null) continue;
      const occ = state.units.find((u) => u.hp > 0 && u.x === nx && u.y === ny);
      if (occ && occ.faction !== unit.faction) continue;
      const nextCost = cur.cost + stepCost;
      if (nextCost > maxMov) continue;
      const nKey = `${nx},${ny}`;
      if (nextCost < (costByKey.get(nKey) ?? Infinity)) {
        costByKey.set(nKey, nextCost);
        parentByKey.set(nKey, curKey);
        queue.push({ x: nx, y: ny, cost: nextCost });
      }
    }
  }

  const targetKey = `${dest.x},${dest.y}`;
  if (!parentByKey.has(targetKey)) {
    return [{ x: unit.x, y: unit.y }, dest];
  }
  const path: ChroniclesCoord[] = [];
  let cursor: string | null = targetKey;
  while (cursor !== null) {
    const [xs, ys] = cursor.split(',');
    path.push({ x: Number(xs), y: Number(ys) });
    cursor = parentByKey.get(cursor) ?? null;
  }
  path.reverse();
  return path;
}

/**
 * Returns all tiles affected by a spell/skill AoE shape centered on `center`.
 */
export function getAreaCoords(
  state: ChroniclesBattleState,
  center: ChroniclesCoord,
  area: SkillAreaShape
): ChroniclesCoord[] {
  const radius = area === 'single' ? 0 : area === 'cross' ? 1 : 2;
  const coords: ChroniclesCoord[] = [];
  for (let y = center.y - radius; y <= center.y + radius; y++) {
    for (let x = center.x - radius; x <= center.x + radius; x++) {
      if (x < 0 || y < 0 || x >= state.width || y >= state.height) continue;
      if (chroniclesManhattan(center, { x, y }) <= radius) {
        coords.push({ x, y });
      }
    }
  }
  return coords;
}

/**
 * Fair Proportional Damage XP (Zero Last-Hit Homework!) + Underdog Catch-Up Floor.
 * - Equal-level: 95% HP pays ~32 XP; 5% last-hit pays ~4 + 6 = 10 XP.
 * - Underdog (attacker below target level): guaranteed minimum floor (8 + gap * 6, up to 35 XP)
 *   and up to 2.5x multiplier so lagging heroes rocket back up to party level!
 */
export function computeProportionalDamageXp(
  damageDealt: number,
  targetMaxHp: number,
  attackerLevel: number,
  targetLevel: number,
  wasKo: boolean
): number {
  const ratio = Math.min(1, Math.max(0, damageDealt / Math.max(1, targetMaxHp)));
  const gap = targetLevel - attackerLevel;
  const levelScale = gap > 0 ? Math.min(2.5, 1 + gap * 0.25) : Math.max(0.7, 1 + gap * 0.12);
  const minXp = gap > 0 ? Math.min(35, 8 + gap * 6) : 4;
  const baseXp = Math.max(minXp, Math.round(34 * ratio * levelScale));
  return baseXp + (wasKo ? 6 : 0);
}

/**
 * Physical base damage with a 22% ATK piercing chip-damage floor so under-leveled heroes
 * still contribute meaningful damage instead of plinking armored foes for 1 HP.
 */
function computePhysicalBaseDamage(
  actor: ChroniclesUnit,
  target: ChroniclesUnit,
  landEff: number
): number {
  const atk = getEffectiveAtk(actor);
  const chipFloor = Math.max(2, Math.round(atk * 0.22));
  return Math.max(chipFloor, atk - Math.floor(getEffectiveDef(target) * (1 + landEff)));
}

/**
 * Catch-Up Victory XP Pool: heroes lagging behind the battle's recommendedLevel
 * earn +50 XP (1 level behind) or +85 XP (2+ levels behind) so nobody requires grinding!
 */
export function computeVictoryXpBonus(
  heroLevel: number,
  recommendedLevel: number,
  isDeployed: boolean
): number {
  const behind = recommendedLevel - heroLevel;
  if (behind >= 2) return 85;
  if (behind === 1) return 50;
  return isDeployed ? 25 : 15;
}

/**
 * Fair Support / Heal XP so Clerics & Sages level naturally alongside frontliners.
 */
export function computeSupportXp(totalHealed: number, avgMaxHp: number, alliesAffected: number): number {
  if (totalHealed > 0) {
    const ratio = Math.min(1, totalHealed / Math.max(1, avgMaxHp));
    return Math.round(12 + 14 * ratio + Math.max(0, alliesAffected - 1) * 4);
  }
  return 14 + Math.max(0, alliesAffected - 1) * 4;
}

function advanceTurn(state: ChroniclesBattleState): ChroniclesBattleState['status'] {
  // Check victory / retreat conditions first
  const enemiesAlive = state.units.some((u) => u.faction === 'enemy' && u.hp > 0);
  const hasBoss = state.units.some((u) => u.faction === 'enemy' && u.isBoss);
  const bossAlive = state.units.some((u) => u.faction === 'enemy' && u.isBoss && u.hp > 0);
  const leader = state.units.find((u) => u.faction === 'party' && u.isLeader && u.hp > 0);
  const seizedGoal = Boolean(
    state.objective === 'seize' &&
      state.seizeCoord &&
      leader &&
      leader.x === state.seizeCoord.x &&
      leader.y === state.seizeCoord.y
  );

  if (!enemiesAlive || (state.objective === 'boss' && hasBoss && !bossAlive) || seizedGoal) {
    state.status = 'victory';
    state.activeUnitId = null;
    state.turnQueue = [];
    state.log.push(
      seizedGoal
        ? 'Goal seized! Victory — the Dawnblade Company breaks through!'
        : state.objective === 'boss' && hasBoss && !bossAlive
          ? 'Enemy Commander defeated! Victory — the Dawnblade Company prevails!'
          : 'Victory! The Dawnblade Company prevails!'
    );
    return 'victory';
  }
  const leaderAlive = Boolean(leader);
  const partyAlive = state.units.some((u) => u.faction === 'party' && u.hp > 0);
  if (!leaderAlive || !partyAlive) {
    state.status = 'retreat';
    state.activeUnitId = null;
    state.turnQueue = [];
    state.log.push('Kaelen fell — retreating to Camp with all earned XP & Level-Ups!');
    return 'retreat';
  }

  let nextQueue = buildTurnQueue(state.units);
  if (nextQueue.length === 0) {
    // New Round! Reset acted flags and tick down status durations
    state.round += 1;
    if (
      state.objective === 'survive' &&
      state.surviveRounds &&
      state.round > state.surviveRounds
    ) {
      state.status = 'victory';
      state.activeUnitId = null;
      state.turnQueue = [];
      state.log.push(
        `Held the line for ${state.surviveRounds} rounds! Victory — the enemy assault collapses!`
      );
      return 'victory';
    }
    for (const u of state.units) {
      if (u.hp <= 0) continue;
      u.actedThisRound = false;
      if (u.statusRounds && u.statusRounds > 0) {
        u.statusRounds -= 1;
        if (u.statusRounds <= 0) {
          u.atkBuffPct = 0;
          u.defBuffPct = 0;
          u.agiMod = 0;
          u.movMod = 0;
          u.statusRounds = 0;
        }
      }
    }
    nextQueue = buildTurnQueue(state.units);
    state.log.push(`— Round ${state.round} —`);
  }

  state.turnQueue = nextQueue;
  state.activeUnitId = nextQueue[0] ?? null;
  return 'active';
}

function applyChestPickup(
  state: ChroniclesBattleState,
  progress: ChroniclesProgress,
  actor: ChroniclesUnit,
  outLevelUps: ChroniclesLevelUpEvent[]
): void {
  if (actor.faction !== 'party' || actor.hp <= 0) return;
  const chest = state.chests.find((c) => !c.opened && c.x === actor.x && c.y === actor.y);
  if (!chest) return;
  chest.opened = true;
  if (chest.healPartyPct) {
    for (const u of state.units) {
      if (u.faction === 'party' && u.hp > 0) {
        u.hp = Math.min(u.maxHp, u.hp + Math.max(1, Math.round((u.maxHp * chest.healPartyPct) / 100)));
        u.mp = Math.min(u.maxMp, u.mp + 3);
      }
    }
    state.log.push(`🎁 ${actor.name} opened ${chest.label} — Party restored +${chest.healPartyPct}% HP & +3 MP!`);
  }
  if (chest.rewardXp > 0 && actor.heroId) {
    const res = awardHeroXp(progress.roster[actor.heroId], chest.rewardXp, state.rngState + 77);
    progress.roster[actor.heroId] = res.updated;
    outLevelUps.push(...res.levelUps);
    actor.level = res.updated.level;
    actor.xp = res.updated.xp;
    actor.maxHp = res.updated.maxHp;
    actor.maxMp = res.updated.maxMp;
    actor.atk = res.updated.atk;
    actor.def = res.updated.def;
    actor.agi = res.updated.agi;
    actor.mov = res.updated.mov;
    actor.skills = getUnlockedSkillsForHero(actor.heroId, res.updated.level, res.updated.promoted);
    state.log.push(`🎁 ${actor.name} opened ${chest.label} (+${chest.rewardXp} XP)!`);
  }
}

function applyShrineEndOfTurnHeal(state: ChroniclesBattleState, unit: ChroniclesUnit): void {
  if (unit.hp <= 0) return;
  const tile = state.tiles[unit.y]?.[unit.x];
  if (tile?.terrain === 'shrine') {
    const healHp = Math.max(1, Math.round(unit.maxHp * 0.4));
    const beforeHp = unit.hp;
    const beforeMp = unit.mp;
    unit.hp = Math.min(unit.maxHp, unit.hp + healHp);
    unit.mp = Math.min(unit.maxMp, unit.mp + 4);
    if (unit.hp > beforeHp || unit.mp > beforeMp) {
      state.log.push(
        `✨ ${unit.name} rested at the Healing Shrine (+${unit.hp - beforeHp} HP, +${unit.mp - beforeMp} MP).`
      );
    }
  }
}

export type ChroniclesAction =
  | { type: 'WAIT'; moveTo: ChroniclesCoord }
  | { type: 'ATTACK'; moveTo: ChroniclesCoord; targetId: string }
  | { type: 'SKILL'; moveTo: ChroniclesCoord; skillId: string; targetCoord: ChroniclesCoord };

export function executeChroniclesAction(
  prevState: ChroniclesBattleState,
  prevProgress: ChroniclesProgress,
  action: ChroniclesAction
): { state: ChroniclesBattleState; progress: ChroniclesProgress } {
  const state: ChroniclesBattleState = structuredClone(prevState);
  const progress: ChroniclesProgress = structuredClone(prevProgress);

  if (state.status !== 'active' || !state.activeUnitId) {
    return { state, progress };
  }
  const actor = state.units.find((u) => u.id === state.activeUnitId && u.hp > 0);
  if (!actor) return { state, progress };

  // Move actor to chosen destination
  actor.x = action.moveTo.x;
  actor.y = action.moveTo.y;

  const actionLevelUps: ChroniclesLevelUpEvent[] = [];
  const victoryLevelUps: ChroniclesLevelUpEvent[] = [];
  state.recentLevelUps = [];
  state.victoryLevelUps = [];

  if (action.type === 'WAIT') {
    actor.actedThisRound = true;
    state.lastCutaway = null;
    applyChestPickup(state, progress, actor, actionLevelUps);
    applyShrineEndOfTurnHeal(state, actor);
    const waitStatus = advanceTurn(state);
    if (waitStatus === 'victory') {
      const alreadyCleared = progress.clearedBattleIds.includes(state.battleId);
      progress.battlesPlayed += 1;
      if (!alreadyCleared) progress.clearedBattleIds.push(state.battleId);
      const deployedIds = new Set(
        state.units.filter((u) => u.faction === 'party' && u.heroId).map((u) => u.heroId!)
      );
      for (const hid of CHRONICLES_HERO_ORDER) {
        const member = progress.roster[hid];
        if (alreadyCleared && member.level >= state.softCapLevel) continue;
        const bonus = computeVictoryXpBonus(member.level, state.recommendedLevel, deployedIds.has(hid));
        const res = awardHeroXp(member, bonus, state.rngState + hid.length * 97);
        progress.roster[hid] = res.updated;
        if (deployedIds.has(hid)) victoryLevelUps.push(...res.levelUps);
      }
    }
    state.recentLevelUps = actionLevelUps;
    state.victoryLevelUps = victoryLevelUps;
    return { state, progress };
  }

  const hits: ChroniclesCutawayHit[] = [];
  let totalXp = 0;
  let skillName = 'Attack';
  let element: 'physical' | 'fire' | 'ice' | 'lightning' | 'holy' | 'wind' = 'physical';
  let counterHit: NonNullable<ChroniclesBattleState['lastCutaway']>['counterHit'];

  const roll = () => {
    const r = nextRand(state.rngState);
    state.rngState = r.nextState;
    return r.value;
  };

  if (action.type === 'ATTACK') {
    const target = state.units.find((u) => u.id === action.targetId && u.hp > 0);
    if (target) {
      const landEff = CHRONICLES_TERRAIN_INFO[state.tiles[target.y][target.x].terrain].landEffect;
      const baseRaw = computePhysicalBaseDamage(actor, target, landEff);
      const innateAntiAir = actor.heroId === 'rowan' && target.flying ? 1.45 : 1;
      const raw = Math.max(2, Math.round(baseRaw * innateAntiAir));
      const variance = 0.9 + roll() * 0.2;
      const underdogCrit = actor.faction === 'party' && target.level > actor.level ? 0.12 : 0;
      const isCrit = roll() < 0.1 + getEffectiveAgi(actor) * 0.005 + underdogCrit;
      const isDouble = getEffectiveAgi(actor) >= getEffectiveAgi(target) + 5 && roll() < 0.45;
      let dmg = Math.max(1, Math.round(raw * variance * (isCrit ? 1.5 : 1)));
      if (isDouble) {
        dmg += Math.max(1, Math.round(raw * 0.85));
      }
      const hpBefore = target.hp;
      target.hp = Math.max(0, target.hp - dmg);
      const ko = target.hp <= 0;

      hits.push({
        targetId: target.id,
        targetSpriteKey: target.heroId ?? (target.enemyArchetype ? `enemy_${target.enemyArchetype}` : undefined),
        targetName: target.name,
        targetPortraitUrl: target.portraitUrl,
        damage: dmg,
        healed: 0,
        isCrit,
        isDouble,
        targetHpBefore: hpBefore,
        targetHpAfter: target.hp,
        targetMaxHp: target.maxHp,
        ko,
      });

      if (actor.faction === 'party') {
        totalXp += computeProportionalDamageXp(
          hpBefore - target.hp,
          target.maxHp,
          actor.level,
          target.level,
          ko
        );
      }

      state.log.push(
        `${actor.name} strikes ${target.name} for ${dmg} dmg${isCrit ? ' (CRIT!)' : ''}${isDouble ? ' (2×!)' : ''}${ko ? ' — KO!' : ''}`
      );

      // Chance-based melee counterattack (25%, 0% vs ranged)
      const dist = chroniclesManhattan(actor, target);
      if (!ko && dist === 1 && target.minRange === 1 && roll() < 0.25) {
        const actorLand = CHRONICLES_TERRAIN_INFO[state.tiles[actor.y][actor.x].terrain].landEffect;
        const cRaw = Math.max(
          1,
          Math.round((getEffectiveAtk(target) - Math.floor(getEffectiveDef(actor) * (1 + actorLand))) * 0.85)
        );
        const aBefore = actor.hp;
        actor.hp = Math.max(0, actor.hp - cRaw);
        counterHit = {
          damage: cRaw,
          actorHpBefore: aBefore,
          actorHpAfter: actor.hp,
          actorMaxHp: actor.maxHp,
          ko: actor.hp <= 0,
        };
        state.log.push(`${target.name} counters ${actor.name} for ${cRaw} dmg!`);
      }
    }
  } else if (action.type === 'SKILL') {
    const skill = CHRONICLES_SKILLS[action.skillId];
    if (skill && actor.mp >= skill.mpCost) {
      actor.mp -= skill.mpCost;
      skillName = skill.name;
      element = skill.element;

      if (skill.isEgress) {
        state.status = 'retreat';
        state.activeUnitId = null;
        state.turnQueue = [];
        state.lastCutaway = null;
        state.log.push(`${actor.name} cast Egress — retreating safely to Camp with all XP!`);
        return { state, progress };
      }

      const areaCoords = getAreaCoords(state, action.targetCoord, skill.area);
      const affected = state.units.filter((u) => {
        if (u.hp <= 0) return false;
        if (!areaCoords.some((c) => c.x === u.x && c.y === u.y)) return false;
        if (skill.targetKind === 'enemy') return u.faction !== actor.faction;
        if (skill.targetKind === 'self') return u.id === actor.id;
        return u.faction === actor.faction;
      });

      let totalHealed = 0;
      let sumMaxHp = 0;

      for (const target of affected) {
        const hpBefore = target.hp;
        let dmg = 0;
        let healed = 0;
        let isCrit = false;
        let statusNote: string | undefined;

        if (skill.targetKind === 'enemy') {
          if (skill.physicalMult) {
            const landEff = CHRONICLES_TERRAIN_INFO[state.tiles[target.y][target.x].terrain].landEffect;
            const raw = computePhysicalBaseDamage(actor, target, landEff);
            const flyerBonus = target.flying && skill.bonusVsFlyerMult ? skill.bonusVsFlyerMult : 1;
            const underdogCrit = actor.faction === 'party' && target.level > actor.level ? 0.12 : 0;
            isCrit = roll() < 0.14 + getEffectiveAgi(actor) * 0.005 + underdogCrit;
            dmg = Math.max(1, Math.round(raw * skill.physicalMult * flyerBonus * (isCrit ? 1.5 : 1)));
          } else if (skill.power > 0) {
            // Magic ignores physical DEF! Scales gently with caster level
            const variance = 0.92 + roll() * 0.16;
            dmg = Math.max(1, Math.round((skill.power + Math.floor(actor.level / 2)) * variance));
          }
          if (dmg > 0) {
            target.hp = Math.max(0, target.hp - dmg);
            if (actor.faction === 'party') {
              totalXp += computeProportionalDamageXp(
                hpBefore - target.hp,
                target.maxHp,
                actor.level,
                target.level,
                target.hp <= 0
              );
            }
          }
          if (skill.debuffAgi) {
            target.agiMod = -(skill.debuffAgi);
            target.statusRounds = 2;
            statusNote = `−${skill.debuffAgi} AGI`;
          }
          if (skill.debuffMov) {
            target.movMod = -(skill.debuffMov);
            target.statusRounds = 2;
            statusNote = `−${skill.debuffMov} MOV`;
          }
          if (skill.debuffDefPct) {
            target.defBuffPct = -(skill.debuffDefPct);
            target.statusRounds = 2;
            statusNote = `−${skill.debuffDefPct}% DEF`;
          }
        } else {
          // Ally / Self healing & buffs
          if (skill.healAmount || skill.healPct) {
            const amt = skill.healPct
              ? Math.max(1, Math.round((target.maxHp * skill.healPct) / 100))
              : (skill.healAmount ?? 0);
            target.hp = Math.min(target.maxHp, target.hp + amt);
            healed = target.hp - hpBefore;
            totalHealed += healed;
            sumMaxHp += target.maxHp;
          }
          if (skill.buffAtkPct) {
            target.atkBuffPct = Math.max(target.atkBuffPct ?? 0, skill.buffAtkPct);
            target.statusRounds = 2;
            statusNote = `+${skill.buffAtkPct}% ATK`;
          }
          if (skill.buffDefPct) {
            target.defBuffPct = Math.max(target.defBuffPct ?? 0, skill.buffDefPct);
            target.statusRounds = 2;
            statusNote = statusNote ? `${statusNote} / +${skill.buffDefPct}% DEF` : `+${skill.buffDefPct}% DEF`;
          }
        }

        hits.push({
          targetId: target.id,
          targetSpriteKey: target.heroId ?? (target.enemyArchetype ? `enemy_${target.enemyArchetype}` : undefined),
          targetName: target.name,
          targetPortraitUrl: target.portraitUrl,
          damage: dmg,
          healed,
          isCrit,
          targetHpBefore: hpBefore,
          targetHpAfter: target.hp,
          targetMaxHp: target.maxHp,
          ko: target.hp <= 0,
          statusNote,
        });
      }

      if (actor.faction === 'party' && skill.targetKind !== 'enemy' && affected.length > 0) {
        totalXp += computeSupportXp(totalHealed, sumMaxHp / affected.length, affected.length);
      } else if (actor.faction === 'party' && skill.targetKind === 'enemy' && totalXp === 0 && affected.length > 0) {
        // Pure debuff like Slow still earns fair XP
        totalXp += 14;
      }

      state.log.push(`${actor.name} used ${skill.name}!`);
    }
  }

  // Anti-grinding Soft Level Cap: heroes at/above the battle's softCapLevel earn 1 XP per action
  if (actor.faction === 'party' && totalXp > 0 && actor.level >= state.softCapLevel) {
    totalXp = 1;
  }

  // Apply earned XP & Level-Ups immediately to BOTH the live unit and persistent roster!
  const levelUps: ChroniclesLevelUpEvent[] = [];
  if (actor.faction === 'party' && actor.heroId && totalXp > 0) {
    const res = awardHeroXp(progress.roster[actor.heroId], totalXp, state.rngState);
    progress.roster[actor.heroId] = res.updated;
    levelUps.push(...res.levelUps);

    actor.level = res.updated.level;
    actor.xp = res.updated.xp;
    const hpGain = res.updated.maxHp - actor.maxHp;
    const mpGain = res.updated.maxMp - actor.maxMp;
    actor.maxHp = res.updated.maxHp;
    actor.maxMp = res.updated.maxMp;
    if (actor.hp > 0) {
      actor.hp = Math.min(actor.maxHp, actor.hp + hpGain);
      actor.mp = Math.min(actor.maxMp, actor.mp + mpGain);
    }
    actor.atk = res.updated.atk;
    actor.def = res.updated.def;
    actor.agi = res.updated.agi;
    actor.mov = res.updated.mov;
    actor.skills = getUnlockedSkillsForHero(actor.heroId, res.updated.level, res.updated.promoted);

    for (const lu of res.levelUps) {
      state.log.push(
        `★ ${lu.heroName} reached Level ${lu.newLevel}!${lu.learnedSkillName ? ` Learned ${lu.learnedSkillName}!` : ''}`
      );
    }
  }

  actor.actedThisRound = true;
  actionLevelUps.push(...levelUps);
  applyChestPickup(state, progress, actor, actionLevelUps);
  applyShrineEndOfTurnHeal(state, actor);

  if (hits.length > 0) {
    state.lastCutaway = {
      id: state.cutawaySeq++,
      backdropUrl: state.backdropUrl,
      actorId: actor.id,
      actorSpriteKey: actor.heroId ?? (actor.enemyArchetype ? `enemy_${actor.enemyArchetype}` : undefined),
      actorName: actor.name,
      actorClass: actor.className,
      actorFaction: actor.faction,
      actorPortraitUrl: actor.portraitUrl,
      actorAccentColor: actor.accentColor,
      skillName,
      element,
      hits,
      counterHit,
      xpGained: totalXp,
      levelUps,
    };
  } else {
    state.lastCutaway = null;
  }

  const nextStatus = advanceTurn(state);

  // Shared Victory XP Pool on battle clear (respects Soft Level Cap on replays so Battle 1 can't be farmed!)
  if (nextStatus === 'victory') {
    const alreadyCleared = progress.clearedBattleIds.includes(state.battleId);
    progress.battlesPlayed += 1;
    if (!alreadyCleared) {
      progress.clearedBattleIds.push(state.battleId);
    }
    const deployedIds = new Set(
      state.units.filter((u) => u.faction === 'party' && u.heroId).map((u) => u.heroId!)
    );
    for (const hid of CHRONICLES_HERO_ORDER) {
      const member = progress.roster[hid];
      if (alreadyCleared && member.level >= state.softCapLevel) continue;
      const bonus = deployedIds.has(hid) ? 25 : 15;
      const res = awardHeroXp(member, bonus, state.rngState + hid.length * 97);
      progress.roster[hid] = res.updated;
      if (deployedIds.has(hid)) victoryLevelUps.push(...res.levelUps);
    }
  }

  state.recentLevelUps = actionLevelUps;
  state.victoryLevelUps = victoryLevelUps;
  return { state, progress };
}

export interface ChroniclesForecast {
  expectedDamage: number;
  likelyKo: boolean;
  critPct: number;
  doublePct: number;
  counterPct: number;
}

/**
 * Computes a live pre-attack forecast when hovering an enemy in Chronicles.
 */
export function computeChroniclesForecast(
  state: ChroniclesBattleState,
  actor: ChroniclesUnit,
  origin: ChroniclesCoord,
  target: ChroniclesUnit,
  skillId?: string | null
): ChroniclesForecast {
  const landEff = CHRONICLES_TERRAIN_INFO[state.tiles[target.y][target.x].terrain].landEffect;
  const dist = chroniclesManhattan(origin, target);
  const underdogCrit = actor.faction === 'party' && target.level > actor.level ? 0.12 : 0;
  if (skillId && CHRONICLES_SKILLS[skillId]) {
    const sk = CHRONICLES_SKILLS[skillId];
    let dmg = 0;
    if (sk.physicalMult) {
      const raw = computePhysicalBaseDamage(actor, target, landEff);
      const flyerBonus = target.flying && sk.bonusVsFlyerMult ? sk.bonusVsFlyerMult : 1;
      dmg = Math.max(1, Math.round(raw * sk.physicalMult * flyerBonus));
    } else if (sk.power > 0) {
      dmg = sk.power + Math.floor(actor.level / 2);
    }
    return {
      expectedDamage: dmg,
      likelyKo: dmg >= target.hp,
      critPct: sk.physicalMult
        ? Math.round((0.14 + getEffectiveAgi(actor) * 0.005 + underdogCrit) * 100)
        : 0,
      doublePct: 0,
      counterPct: 0,
    };
  }
  const baseRaw = computePhysicalBaseDamage(actor, target, landEff);
  const innateAntiAir = actor.heroId === 'rowan' && target.flying ? 1.45 : 1;
  const raw = Math.max(2, Math.round(baseRaw * innateAntiAir));
  const doublePct = getEffectiveAgi(actor) >= getEffectiveAgi(target) + 5 ? 45 : 0;
  return {
    expectedDamage: raw,
    likelyKo: raw >= target.hp,
    critPct: Math.round((0.1 + getEffectiveAgi(actor) * 0.005 + underdogCrit) * 100),
    doublePct,
    counterPct: dist === 1 && target.minRange === 1 && raw < target.hp ? 25 : 0,
  };
}

/**
 * Smart single-unit RPG Enemy AI:
 * Picks the highest-value attack or spell from reachable tiles, or advances toward the nearest hero.
 */
export function chooseChroniclesEnemyAction(state: ChroniclesBattleState): ChroniclesAction {
  const actor = state.units.find((u) => u.id === state.activeUnitId && u.hp > 0);
  if (!actor) return { type: 'WAIT', moveTo: { x: 0, y: 0 } };

  const reachable = computeChroniclesReachable(state, actor);
  const heroes = state.units.filter((u) => u.faction === 'party' && u.hp > 0);
  if (heroes.length === 0) return { type: 'WAIT', moveTo: { x: actor.x, y: actor.y } };

  let bestScore = -Infinity;
  let bestAction: ChroniclesAction = { type: 'WAIT', moveTo: { x: actor.x, y: actor.y } };

  for (const dest of reachable) {
    const landEff = CHRONICLES_TERRAIN_INFO[state.tiles[dest.y][dest.x].terrain].landEffect;

    // 1. Evaluate offensive skills (prefer hitting multiple heroes with AoE!)
    for (const sid of actor.skills) {
      const sk = CHRONICLES_SKILLS[sid];
      if (!sk || actor.mp < sk.mpCost || sk.targetKind !== 'enemy') continue;
      for (const h of heroes) {
        const dist = chroniclesManhattan(dest, h);
        if (dist < sk.minRange || dist > sk.maxRange) continue;
        const area = getAreaCoords(state, h, sk.area);
        const caught = heroes.filter((t) => area.some((c) => c.x === t.x && c.y === t.y));
        const score = caught.length * 42 + (sk.power || getEffectiveAtk(actor)) + landEff * 15;
        if (score > bestScore) {
          bestScore = score;
          bestAction = { type: 'SKILL', moveTo: dest, skillId: sid, targetCoord: { x: h.x, y: h.y } };
        }
      }
    }

    // 2. Evaluate basic attacks
    for (const h of heroes) {
      const dist = chroniclesManhattan(dest, h);
      if (dist < actor.minRange || dist > actor.maxRange) continue;
      const dmgEst = Math.max(1, getEffectiveAtk(actor) - getEffectiveDef(h));
      const killBonus = dmgEst >= h.hp ? 45 : 0;
      const score = 25 + dmgEst * 2 + killBonus + landEff * 15;
      if (score > bestScore) {
        bestScore = score;
        bestAction = { type: 'ATTACK', moveTo: dest, targetId: h.id };
      }
    }

    // 3. Otherwise advance toward nearest hero
    let minDist = Infinity;
    for (const h of heroes) {
      const d = chroniclesManhattan(dest, h);
      if (d < minDist) minDist = d;
    }
    const moveScore = 10 - minDist * 2 + landEff * 8;
    if (moveScore > bestScore) {
      bestScore = moveScore;
      bestAction = { type: 'WAIT', moveTo: dest };
    }
  }

  return bestAction;
}
