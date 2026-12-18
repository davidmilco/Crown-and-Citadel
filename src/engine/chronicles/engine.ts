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
} from '@/engine/chronicles/roster';
import type {
  ChroniclesBattleDef,
  ChroniclesBattleState,
  ChroniclesCoord,
  ChroniclesCutawayHit,
  ChroniclesHeroId,
  ChroniclesLevelUpEvent,
  ChroniclesProgress,
  ChroniclesTerrain,
  ChroniclesTile,
  ChroniclesUnit,
  ChroniclesVictoryXpEntry,
  SkillAreaShape,
  SkillElement,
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
    const member = safeProgress.roster[hid];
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
    battleNumber: def.number,
    book: def.book ?? (def.number <= 25 ? 1 : def.number <= 50 ? 2 : 3),
    overflowXpPool: 0,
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
 * Returns all tiles affected by a spell/skill AoE shape centered on `center` (with optional `origin` for directional `line3`).
 */
export function getAreaCoords(
  state: ChroniclesBattleState,
  center: ChroniclesCoord,
  area: SkillAreaShape,
  origin?: ChroniclesCoord
): ChroniclesCoord[] {
  const coords: ChroniclesCoord[] = [];
  if (area === 'line3') {
    const dx = origin ? Math.sign(center.x - origin.x) : 1;
    const dy = origin ? Math.sign(center.y - origin.y) : 0;
    const stepX = dx === 0 && dy === 0 ? 1 : dx;
    const stepY = dx === 0 && dy === 0 ? 0 : dy;
    for (let i = 0; i < 3; i++) {
      const x = center.x + stepX * i;
      const y = center.y + stepY * i;
      if (x >= 0 && y >= 0 && x < state.width && y < state.height) {
        coords.push({ x, y });
      }
    }
    return coords;
  }
  if (area === 'ring8') {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const x = center.x + dx;
        const y = center.y + dy;
        if (x >= 0 && y >= 0 && x < state.width && y < state.height) {
          coords.push({ x, y });
        }
      }
    }
    return coords;
  }
  const radius = area === 'single' ? 0 : area === 'cross' ? 1 : 2;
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

const COMBAT_PACING_SCALE = 0.78;
const BOSS_DAMAGE_MULT = 1.4;
const CRIT_DAMAGE_MULT = 1.35;
const DOUBLE_ATTACK_AGI_GAP = 8;
const DOUBLE_ATTACK_CHANCE = 0.30;
const DOUBLE_ATTACK_BONUS_MULT = 0.50;
const WEAK_ELEMENT_MULT = 1.35;
const RESIST_ELEMENT_MULT = 0.75;

const ENEMY_ELEMENTAL_AFFINITIES: Record<
  string,
  { weak: SkillElement[]; resist: SkillElement[] }
> = {
  raider: { weak: ['fire'], resist: [] },
  archer: { weak: ['wind'], resist: [] },
  mage: { weak: ['holy'], resist: ['fire', 'ice'] },
  knight: { weak: ['lightning'], resist: ['wind'] },
  wyvern: { weak: ['wind', 'ice'], resist: ['fire'] },
  leviathan: { weak: ['lightning', 'fire'], resist: ['ice'] },
  assassin: { weak: ['ice', 'holy'], resist: ['wind'] },
  colossus: { weak: ['lightning', 'holy'], resist: ['fire', 'ice'] },
  boss: { weak: ['holy'], resist: [] },
  goblin: { weak: ['fire'], resist: [] },
  ogre: { weak: ['fire', 'ice'], resist: ['wind'] },
  harpy: { weak: ['wind', 'lightning'], resist: ['ice'] },
  lizardman: { weak: ['lightning', 'ice'], resist: ['fire'] },
  skeleton: { weak: ['holy', 'fire'], resist: ['ice'] },
  gargoyle: { weak: ['lightning', 'holy'], resist: ['fire', 'wind'] },
  golem: { weak: ['lightning', 'holy'], resist: ['fire', 'ice'] },
  lich: { weak: ['holy', 'fire'], resist: ['ice', 'lightning'] },
  wolf: { weak: ['fire'], resist: ['wind'] },
  minotaur: { weak: ['ice'], resist: ['fire'] },
  scorpion: { weak: ['ice', 'lightning'], resist: ['fire'] },
  yeti: { weak: ['fire'], resist: ['ice'] },
  siren: { weak: ['lightning'], resist: ['ice'] },
  hellhound: { weak: ['ice'], resist: ['fire'] },
  chimera: { weak: ['ice', 'holy'], resist: ['fire', 'wind'] },
  demon: { weak: ['holy'], resist: ['fire', 'lightning'] },
};

const HERO_ELEMENTAL_RESISTANCES: Record<ChroniclesHeroId, SkillElement[]> = {
  kaelen: ['holy'],
  wren: ['holy'],
  tilly: ['lightning'],
  mona: ['fire'],
  percy: ['wind'],
  sera: ['holy'],
  rowan: ['wind'],
  bram: ['wind'],
  aldric: ['lightning'],
  lyra: ['ice'],
  garrick: ['wind'],
  vespera: ['ice', 'holy'],
  corvus: ['wind'],
  naya: ['ice'],
  drakon: ['fire'],
  solaris: ['holy'],
  valen: ['holy'],
};

/** Returns a unit's elemental weaknesses & resistances (enemies have weak+resist; heroes have thematic resistances). */
export function getUnitElementalAffinity(unit: ChroniclesUnit): {
  weak: SkillElement[];
  resist: SkillElement[];
} {
  if (unit.faction === 'party' && unit.heroId) {
    return { weak: [], resist: HERO_ELEMENTAL_RESISTANCES[unit.heroId] ?? [] };
  }
  const key = unit.isBoss ? 'boss' : (unit.enemyArchetype ?? '');
  return ENEMY_ELEMENTAL_AFFINITIES[key] ?? { weak: [], resist: [] };
}

/** Computes elemental multiplier (1.35× WEAK, 0.75× RESIST, 1.0× neutral) for non-physical elemental skills. */
export function computeElementalAffinity(
  target: ChroniclesUnit,
  element: SkillElement
): { mult: number; tag?: 'weak' | 'resist' } {
  if (element === 'physical') return { mult: 1 };
  const aff = getUnitElementalAffinity(target);
  if (aff.weak.includes(element)) return { mult: WEAK_ELEMENT_MULT, tag: 'weak' };
  if (aff.resist.includes(element)) return { mult: RESIST_ELEMENT_MULT, tag: 'resist' };
  return { mult: 1 };
}

/**
 * Physical base damage with a 22% ATK piercing chip-damage floor (35% for Bosses) and 0.78× tactical pacing scalar.
 * Bosses deal +40% damage so chapter commanders feel genuinely threatening against a full 10–11 hero squad.
 * Optional `ignoreDefPct` (e.g. 70% for Tilly's Thunder Lance) pierces target DEF and terrain cover!
 */
export function computePhysicalBaseDamage(
  actor: ChroniclesUnit,
  target: ChroniclesUnit,
  landEff: number,
  ignoreDefPct = 0
): number {
  const atk = getEffectiveAtk(actor);
  const chipPct = actor.isBoss ? 0.35 : 0.22;
  const chipFloor = Math.max(2, Math.round(atk * chipPct));
  const effDef =
    ignoreDefPct > 0
      ? Math.floor(getEffectiveDef(target) * (1 - ignoreDefPct / 100))
      : Math.floor(getEffectiveDef(target) * (1 + landEff));
  const raw = Math.max(chipFloor, atk - effDef);
  const bossMult = actor.isBoss ? BOSS_DAMAGE_MULT : 1;
  return Math.max(2, Math.round(raw * COMBAT_PACING_SCALE * bossMult));
}

/**
 * Capped critical-hit chance:
 * - Basic attacks cap at 25%; normal physical skills cap at 30%.
 * - Precision / Duelist signature skills with `critMult: 2` double crit chance up to 50%!
 */
function computeCritChance(
  actor: ChroniclesUnit,
  target: ChroniclesUnit,
  isSkill: boolean,
  critMult = 1
): number {
  const underdogCrit = actor.faction === 'party' && target.level > actor.level ? 0.1 : 0;
  const baseCap = isSkill ? 0.3 : 0.25;
  const raw = (isSkill ? 0.12 : 0.08) + getEffectiveAgi(actor) * 0.004 + underdogCrit;
  const cappedBase = Math.min(baseCap, raw);
  return critMult > 1 ? Math.min(0.5, cappedBase * critMult) : cappedBase;
}

/**
 * Computes healing restored by a support skill (supports both % max HP and caster-level-scaled Cleric heals).
 */
export function computeHealSkillAmount(
  actor: ChroniclesUnit,
  target: ChroniclesUnit,
  skill: { healAmount?: number; healPerLevel?: number; healPct?: number }
): number {
  if (skill.healPct) {
    return Math.max(1, Math.round((target.maxHp * skill.healPct) / 100));
  }
  const base = skill.healAmount ?? 0;
  if (base <= 0) return 0;
  return Math.max(1, Math.round(base + actor.level * (skill.healPerLevel ?? 0)));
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
    actor.skills = getUnlockedSkillsForHero(
      actor.heroId,
      res.updated.level,
      res.updated.promoted,
      getHeroPromotionTier(res.updated)
    );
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

function resolveCutawaySpriteKey(
  u: ChroniclesUnit,
  biome?: ChroniclesBattleState['biome'],
  book?: ChroniclesBattleState['book']
): string | undefined {
  if (u.heroId) {
    const tier = u.promotionTier ?? (u.promoted ? 1 : 0);
    return tier >= 1 ? `${u.heroId}_t${tier}` : u.heroId;
  }
  const lower = u.name.toLowerCase();
  if (u.isBoss) {
    if (lower.includes('thalassor')) {
      return lower.includes('ascended') ? 'enemy_eclipse_thalassor' : 'enemy_thalassor';
    }
    if (lower.includes('coral warlord')) return 'enemy_coral_warlord';
    if (lower.includes('malakor')) return 'enemy_malakor';
    if (lower.includes('nyx')) return 'enemy_priestess_nyx';
    if (lower.includes('vespera')) return 'vespera';
    if (lower.includes('garrick')) return 'garrick';
    if (lower.includes('varek')) return 'enemy_knight';
    if (lower.includes('abyssal warden')) return 'enemy_colossus';
    if (lower.includes('vine matriarch')) return 'enemy_vine_matriarch';
    if (lower.includes('artificer kael')) return 'enemy_kael';
    if (lower.includes('eclipse seraph')) return 'enemy_eclipse_seraph';
    if (lower.includes('vorthak')) return 'enemy_general_vorthak';
    if (lower.includes('archon') || lower.includes('vorak') || book === 3 || biome === 'eclipse') {
      return 'enemy_eclipse_archon';
    }
  }
  if (u.faction === 'enemy') {
    if (u.enemyArchetype === 'knight') {
      if (lower.includes('sentinel') || book === 3 || biome === 'eclipse') {
        return 'enemy_eclipse_sentinel';
      }
      if (biome === 'alpine') return 'enemy_frost_knight';
    }
    if (u.enemyArchetype === 'raider' && (biome === 'coast' || biome === 'coral' || book === 2)) {
      return 'enemy_corsair_raider';
    }
    if (u.enemyArchetype === 'mage' && (book === 3 || biome === 'eclipse' || biome === 'sky')) {
      return 'enemy_eclipse_mage';
    }
    if (u.enemyArchetype === 'archer' && (book === 3 || biome === 'eclipse' || biome === 'sky')) {
      return 'enemy_eclipse_archer';
    }
    if (u.enemyArchetype === 'wyvern' && (book === 3 || biome === 'eclipse' || biome === 'sky')) {
      return 'enemy_eclipse_wyvern';
    }
  }
  return u.enemyArchetype ? `enemy_${u.enemyArchetype}` : undefined;
}

export type ChroniclesAction =
  | { type: 'WAIT'; moveTo: ChroniclesCoord }
  | { type: 'ATTACK'; moveTo: ChroniclesCoord; targetId: string }
  | { type: 'SKILL'; moveTo: ChroniclesCoord; skillId: string; targetCoord: ChroniclesCoord };

function applyVictoryRewards(
  state: ChroniclesBattleState,
  progress: ChroniclesProgress,
  victoryLevelUps: ChroniclesLevelUpEvent[]
): void {
  const alreadyCleared = progress.clearedBattleIds.includes(state.battleId);
  progress.battlesPlayed += 1;
  if (!alreadyCleared) {
    progress.clearedBattleIds.push(state.battleId);
  }
  const deployedIds = new Set(
    state.units.filter((u) => u.faction === 'party' && u.heroId).map((u) => u.heroId!)
  );
  const battleNum = state.battleNumber ?? 75;
  const unlockedIds = CHRONICLES_HERO_ORDER.filter(
    (hid) => deployedIds.has(hid) || CHRONICLES_HERO_BOOKS[hid].joinsAtBattle <= battleNum
  );

  // Track XP needed for any hero to reach state.softCapLevel (0 XP at softCapLevel)
  const xpToReachCap = (lv: number, xp: number) =>
    lv >= state.softCapLevel ? 0 : Math.max(0, (state.softCapLevel - lv) * 100 - xp);

  const hasLaggingHero = unlockedIds.some(
    (hid) => progress.roster[hid].level < state.softCapLevel
  );

  // 1. Start Shared Catch-Up Pool with all overflow combat XP banked by capped heroes during the battle!
  let sharedPool = state.overflowXpPool ?? 0;
  const baseGrant: Partial<Record<ChroniclesHeroId, number>> = {};
  const pooledGrant: Partial<Record<ChroniclesHeroId, number>> = {};

  for (const hid of unlockedIds) {
    const member = progress.roster[hid];
    const isDeployed = deployedIds.has(hid);
    const rawBonus = computeVictoryXpBonus(member.level, state.recommendedLevel, isDeployed);
    if (member.level >= state.softCapLevel) {
      if (hasLaggingHero) {
        // Capped hero donates their victory XP share straight into the Shared Catch-Up Pool!
        sharedPool += rawBonus;
        baseGrant[hid] = 0;
      } else {
        baseGrant[hid] = alreadyCleared ? 0 : rawBonus;
      }
    } else {
      const capRoom = xpToReachCap(member.level, member.xp);
      const granted = Math.min(rawBonus, capRoom);
      baseGrant[hid] = granted;
      if (rawBonus > granted) {
        sharedPool += rawBonus - granted;
      }
    }
  }

  // 2. Funnel Shared Catch-Up Pool into lagging unlocked heroes (lowest level first) until everyone hits softCapLevel!
  const projLevel: Record<string, number> = {};
  const projXp: Record<string, number> = {};
  for (const hid of unlockedIds) {
    const m = progress.roster[hid];
    const tot = m.xp + (baseGrant[hid] ?? 0);
    projLevel[hid] = m.level + Math.floor(tot / 100);
    projXp[hid] = tot % 100;
  }

  let totalPooledDistributed = 0;
  while (sharedPool > 0) {
    const needy = unlockedIds.filter(
      (hid) => xpToReachCap(projLevel[hid], projXp[hid]) > 0
    );
    if (needy.length === 0) break;

    // Sort lowest level first, then lowest XP, then deployed heroes first
    needy.sort((a, b) => {
      if (projLevel[a] !== projLevel[b]) return projLevel[a] - projLevel[b];
      if (projXp[a] !== projXp[b]) return projXp[a] - projXp[b];
      const aDep = deployedIds.has(a) ? 0 : 1;
      const bDep = deployedIds.has(b) ? 0 : 1;
      return aDep - bDep;
    });

    const minLv = projLevel[needy[0]];
    const tierGroup = needy.filter((hid) => projLevel[hid] === minLv);
    // Distribute evenly across the lowest-level group (at least 1 XP per pass)
    const perHeroBudget = Math.max(1, Math.floor(sharedPool / tierGroup.length));
    let spentThisPass = 0;
    for (const hid of tierGroup) {
      if (sharedPool <= 0) break;
      const room = xpToReachCap(projLevel[hid], projXp[hid]);
      // Don't overshoot next level by more than needed so other tied heroes stay balanced
      const step = Math.min(sharedPool, room, Math.max(perHeroBudget, 100 - projXp[hid]));
      if (step <= 0) continue;
      pooledGrant[hid] = (pooledGrant[hid] ?? 0) + step;
      const tot = projXp[hid] + step;
      projLevel[hid] += Math.floor(tot / 100);
      projXp[hid] = tot % 100;
      sharedPool -= step;
      spentThisPass += step;
      totalPooledDistributed += step;
    }
    if (spentThisPass === 0) break;
  }

  // 3. Apply final XP awards and build the animated Victory XP Summary (deployed + any benched hero who caught up!)
  const summary: ChroniclesVictoryXpEntry[] = [];
  for (const hid of unlockedIds) {
    const member = progress.roster[hid];
    const isDeployed = deployedIds.has(hid);
    const pooled = pooledGrant[hid] ?? 0;
    const totalBonus = (baseGrant[hid] ?? 0) + pooled;
    const levelBefore = member.level;
    const xpBefore = member.xp;
    if (totalBonus > 0) {
      const res = awardHeroXp(member, totalBonus, state.rngState + hid.length * 97);
      progress.roster[hid] = res.updated;
      if (isDeployed || pooled > 0) {
        victoryLevelUps.push(...res.levelUps);
        summary.push({
          heroId: hid,
          levelBefore,
          xpBefore,
          xpGained: totalBonus,
          levelAfter: res.updated.level,
          xpAfter: res.updated.xp,
          leveledUp: res.updated.level > levelBefore,
          catchUpSurge: totalBonus >= 50,
          pooledXp: pooled > 0 ? pooled : undefined,
          benched: !isDeployed,
        });
      }
    } else if (isDeployed) {
      summary.push({
        heroId: hid,
        levelBefore,
        xpBefore,
        xpGained: 0,
        levelAfter: levelBefore,
        xpAfter: xpBefore,
        leveledUp: false,
      });
    }
  }
  state.victoryXpSummary = summary;
  state.totalPooledXpDistributed = totalPooledDistributed;
  if (totalPooledDistributed > 0) {
    state.log.push(
      `⚡ Shared XP Pool funneled +${totalPooledDistributed} overflow XP to under-leveled allies!`
    );
  }
}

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
      applyVictoryRewards(state, progress, victoryLevelUps);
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
      const isCrit = roll() < computeCritChance(actor, target, false);
      const isDouble =
        getEffectiveAgi(actor) >= getEffectiveAgi(target) + DOUBLE_ATTACK_AGI_GAP &&
        roll() < DOUBLE_ATTACK_CHANCE;
      let dmg = Math.max(1, Math.round(raw * variance * (isCrit ? CRIT_DAMAGE_MULT : 1)));
      if (isDouble) {
        dmg += Math.max(1, Math.round(raw * DOUBLE_ATTACK_BONUS_MULT));
      }
      const hpBefore = target.hp;
      target.hp = Math.max(0, target.hp - dmg);
      const ko = target.hp <= 0;

      hits.push({
        targetId: target.id,
        targetSpriteKey: resolveCutawaySpriteKey(target, state.biome, state.book),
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
        const cRaw = Math.max(1, Math.round(computePhysicalBaseDamage(target, actor, actorLand) * 0.85));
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

      const areaCoords = getAreaCoords(state, action.targetCoord, skill.area, actor);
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
        let elementalTag: 'weak' | 'resist' | undefined;

        if (skill.targetKind === 'enemy') {
          const elemAff = computeElementalAffinity(target, skill.element);
          elementalTag = elemAff.tag;
          if (skill.physicalMult) {
            const landEff = CHRONICLES_TERRAIN_INFO[state.tiles[target.y][target.x].terrain].landEffect;
            const raw = computePhysicalBaseDamage(actor, target, landEff, skill.ignoreDefPct ?? 0);
            const flyerBonus = target.flying && skill.bonusVsFlyerMult ? skill.bonusVsFlyerMult : 1;
            isCrit = roll() < computeCritChance(actor, target, true, skill.critMult ?? 1);
            dmg = Math.max(
              1,
              Math.round(
                raw *
                  skill.physicalMult *
                  flyerBonus *
                  elemAff.mult *
                  (isCrit ? CRIT_DAMAGE_MULT : 1)
              )
            );
          } else if (skill.power > 0) {
            // Magic/Holy ignores terrain cover, uses light Magic RES (20% DEF), elemental affinity & epicenter AoE falloff
            const variance = 0.92 + roll() * 0.16;
            const falloff = computeAoeFalloffMult(skill.area, action.targetCoord, target);
            dmg = Math.max(
              1,
              Math.round(computeMagicSkillDamage(actor, skill.power, target) * elemAff.mult * falloff * variance)
            );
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
            const amt = computeHealSkillAmount(actor, target, skill);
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
          targetSpriteKey: resolveCutawaySpriteKey(target, state.biome, state.book),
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
          elementalTag,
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

  // Anti-grinding Soft Level Cap: heroes at/above softCapLevel earn 1 XP per action,
  // while their overflow combat XP flows into the party's Shared Catch-Up Pool!
  if (actor.faction === 'party' && totalXp > 0 && actor.level >= state.softCapLevel) {
    state.overflowXpPool = (state.overflowXpPool ?? 0) + Math.max(0, totalXp - 1);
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
    actor.skills = getUnlockedSkillsForHero(
      actor.heroId,
      res.updated.level,
      res.updated.promoted,
      getHeroPromotionTier(res.updated)
    );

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
      actorSpriteKey: resolveCutawaySpriteKey(actor, state.biome, state.book),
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

  // Shared Victory XP Pool on battle clear (uses Catch-Up Surge + respects Soft Level Cap on replays!)
  if (nextStatus === 'victory') {
    applyVictoryRewards(state, progress, victoryLevelUps);
  }

  state.recentLevelUps = actionLevelUps;
  state.victoryLevelUps = victoryLevelUps;
  return { state, progress };
}

/**
 * Computes magic / holy skill damage:
 * - Lv 1–12 (Book I): `basePower + Math.floor(level / 2)`
 * - Lv 13+ (Books II & III): adds `+0.95/lv` for heroes (`+0.45/lv` for enemies)
 * - Light Magic Resistance: subtracts 20% of target DEF (floored at 40% of raw power) and applies 0.78× combat pacing.
 */
export function computeMagicSkillDamage(
  actor: ChroniclesUnit,
  basePower: number,
  target?: ChroniclesUnit
): number {
  const baseScale = Math.floor(actor.level / 2);
  const lateLevels = Math.max(0, actor.level - 12);
  const lateBonus = Math.round(lateLevels * (actor.faction === 'party' ? 0.95 : 0.45));
  const raw = basePower + baseScale + lateBonus;
  const afterRes = target
    ? Math.max(Math.round(raw * 0.4), raw - Math.round(getEffectiveDef(target) * 0.2))
    : raw;
  const bossMult = actor.isBoss ? BOSS_DAMAGE_MULT : 1;
  return Math.max(1, Math.round(afterRes * COMBAT_PACING_SCALE * bossMult));
}

/**
 * Epicenter AoE splash falloff for cross/diamond magic spells:
 * - Center tile (dist 0): 100%
 * - Inner ring (dist 1): 80%
 * - Outer diamond ring (dist 2+): 60%
 */
export function computeAoeFalloffMult(
  area: SkillAreaShape,
  epicenter: ChroniclesCoord,
  target: ChroniclesCoord
): number {
  if (area !== 'cross' && area !== 'diamond') return 1.0;
  const dist = chroniclesManhattan(epicenter, target);
  if (dist <= 0) return 1.0;
  if (dist === 1) return 0.8;
  return 0.6;
}

export interface ChroniclesForecast {
  expectedDamage: number;
  likelyKo: boolean;
  critPct: number;
  doublePct: number;
  counterPct: number;
  elementalTag?: 'weak' | 'resist';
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
  if (skillId && CHRONICLES_SKILLS[skillId]) {
    const sk = CHRONICLES_SKILLS[skillId];
    const elemAff = computeElementalAffinity(target, sk.element);
    let dmg = 0;
    if (sk.physicalMult) {
      const raw = computePhysicalBaseDamage(actor, target, landEff, sk.ignoreDefPct ?? 0);
      const flyerBonus = target.flying && sk.bonusVsFlyerMult ? sk.bonusVsFlyerMult : 1;
      dmg = Math.max(1, Math.round(raw * sk.physicalMult * flyerBonus * elemAff.mult));
    } else if (sk.power > 0) {
      dmg = Math.max(1, Math.round(computeMagicSkillDamage(actor, sk.power, target) * elemAff.mult));
    }
    return {
      expectedDamage: dmg,
      likelyKo: dmg >= target.hp,
      critPct: sk.physicalMult
        ? Math.round(computeCritChance(actor, target, true, sk.critMult ?? 1) * 100)
        : 0,
      doublePct: 0,
      counterPct: 0,
      elementalTag: elemAff.tag,
    };
  }
  const baseRaw = computePhysicalBaseDamage(actor, target, landEff);
  const innateAntiAir = actor.heroId === 'rowan' && target.flying ? 1.45 : 1;
  const raw = Math.max(2, Math.round(baseRaw * innateAntiAir));
  const doublePct =
    getEffectiveAgi(actor) >= getEffectiveAgi(target) + DOUBLE_ATTACK_AGI_GAP
      ? Math.round(DOUBLE_ATTACK_CHANCE * 100)
      : 0;
  return {
    expectedDamage: raw,
    likelyKo: raw >= target.hp,
    critPct: Math.round(computeCritChance(actor, target, false) * 100),
    doublePct,
    counterPct: dist === 1 && target.minRange === 1 && raw < target.hp ? 25 : 0,
  };
}

/**
 * True when this enemy will not leave its post. Bosses hold until a hero is within 6 tiles
 * or they are wounded. Other squads hold past 8 tiles (10 if they fly), except on a survive
 * map and except the late cleanup when three or fewer remain after round 6.
 */
export function enemyHoldsPosition(
  state: ChroniclesBattleState,
  enemy: ChroniclesUnit,
  heroes: readonly ChroniclesUnit[]
): boolean {
  if (enemy.hp < enemy.maxHp || heroes.length === 0) return false;
  const nearest = Math.min(...heroes.map((hero) => chroniclesManhattan(enemy, hero)));
  if (enemy.isBoss) return nearest > 6;
  if (state.objective === 'survive') return false;
  const enemiesRemaining = state.units.filter((unit) => unit.faction === 'enemy' && unit.hp > 0).length;
  if (state.round >= 6 && enemiesRemaining <= 3) return false;
  const aggroRadius = enemy.flying ? 10 : 8;
  return nearest > aggroRadius;
}

/**
 * Tactical Shining Force-style RPG Enemy AI:
 * - Respects Zone Aggro (distant squads hold their posts until heroes approach, except on Survive maps)
 * - Anchors Bosses to their throne/dais until heroes enter their inner sanctum or injure them
 * - Uses class-smart positioning (ranged kiting, flanker backline hunting, vanguard cover holding, shrine healing)
 */
export function chooseChroniclesEnemyAction(state: ChroniclesBattleState): ChroniclesAction {
  const actor = state.units.find((u) => u.id === state.activeUnitId && u.hp > 0);
  if (!actor) return { type: 'WAIT', moveTo: { x: 0, y: 0 } };

  const reachable = computeChroniclesReachable(state, actor);
  const heroes = state.units.filter((u) => u.faction === 'party' && u.hp > 0);
  if (heroes.length === 0) return { type: 'WAIT', moveTo: { x: actor.x, y: actor.y } };

  const lowHp = actor.hp < actor.maxHp * 0.45;
  const isRanged =
    actor.minRange >= 2 ||
    actor.enemyArchetype === 'archer' ||
    actor.enemyArchetype === 'mage' ||
    actor.enemyArchetype === 'siren' ||
    actor.enemyArchetype === 'lich';
  const isFlanker =
    Boolean(actor.flying) ||
    actor.enemyArchetype === 'assassin' ||
    actor.enemyArchetype === 'wolf' ||
    actor.enemyArchetype === 'hellhound' ||
    actor.enemyArchetype === 'goblin';
  const isVanguard =
    actor.enemyArchetype === 'knight' ||
    actor.enemyArchetype === 'colossus' ||
    actor.enemyArchetype === 'golem' ||
    actor.enemyArchetype === 'ogre' ||
    actor.enemyArchetype === 'minotaur' ||
    actor.enemyArchetype === 'yeti';

  const holdingPost = enemyHoldsPosition(state, actor, heroes);
  const bossHoldingDais = Boolean(actor.isBoss) && holdingPost;
  const garrisonHoldingPost = !actor.isBoss && holdingPost;

  const countAdjacentMeleeHeroes = (coord: ChroniclesCoord) =>
    heroes.filter((h) => h.minRange === 1 && chroniclesManhattan(coord, h) === 1).length;

  const targetPriorityBonus = (h: ChroniclesUnit): number => {
    let bonus = 0;
    // Flankers actively hunt low-DEF backliners (mages, healers, archers)
    if (isFlanker) {
      if (h.def <= 10 || h.heroId === 'mona' || h.heroId === 'sera' || h.heroId === 'rowan' || h.heroId === 'aldric' || h.heroId === 'solaris') {
        bonus += 18;
      }
    }
    // Mild focus on already wounded heroes
    if (h.hp < h.maxHp * 0.5) bonus += 10;
    return bonus;
  };

  let bestAttackScore = -Infinity;
  let bestAttackAction: ChroniclesAction | null = null;
  let bestMoveScore = -Infinity;
  let bestMoveAction: ChroniclesAction = { type: 'WAIT', moveTo: { x: actor.x, y: actor.y } };

  for (const dest of reachable) {
    const terrain = state.tiles[dest.y][dest.x].terrain;
    const landEff = CHRONICLES_TERRAIN_INFO[terrain].landEffect;
    const adjMelee = countAdjacentMeleeHeroes(dest);
    const shrineBonus = lowHp && terrain === 'shrine' ? 24 : 0;
    const coverWeight = isVanguard ? 30 : isRanged ? 28 : 16;

    // 1. Evaluate offensive skills (prefer multi-target AoE, safe range, and lethal KOs!)
    for (const sid of actor.skills) {
      const sk = CHRONICLES_SKILLS[sid];
      if (!sk || actor.mp < sk.mpCost || sk.targetKind !== 'enemy') continue;
      for (const h of heroes) {
        const dist = chroniclesManhattan(dest, h);
        if (dist < sk.minRange || dist > sk.maxRange) continue;
        // Bosses holding their dais only step <= 2 tiles out to cast
        if (bossHoldingDais && chroniclesManhattan(actor, dest) > 2) continue;
        const area = getAreaCoords(state, h, sk.area, dest);
        const caught = heroes.filter((t) => area.some((c) => c.x === t.x && c.y === t.y));
        const hElem = computeElementalAffinity(h, sk.element).mult;
        const baseMagicDmg = sk.power > 0 ? Math.round(computeMagicSkillDamage(actor, sk.power, h) * hElem) : 0;
        const hLand = CHRONICLES_TERRAIN_INFO[state.tiles[h.y][h.x].terrain].landEffect;
        const estDmg =
          sk.power > 0
            ? baseMagicDmg
            : Math.max(
                2,
                Math.round(
                  computePhysicalBaseDamage(actor, h, hLand, sk.ignoreDefPct ?? 0) *
                    (sk.physicalMult ?? 1.2) *
                    hElem
                )
              );
        const lethalCount = caught.filter((t) => {
          const tElem = computeElementalAffinity(t, sk.element).mult;
          const perTarget =
            sk.power > 0
              ? Math.round(
                  computeMagicSkillDamage(actor, sk.power, t) *
                    tElem *
                    computeAoeFalloffMult(sk.area, h, t)
                )
              : estDmg;
          return perTarget >= t.hp;
        }).length;
        const rangeSafety = isRanged ? (dist >= 2 ? 20 : -16) - adjMelee * 14 : 0;
        const score =
          caught.length * 46 +
          lethalCount * 42 +
          estDmg +
          targetPriorityBonus(h) +
          rangeSafety +
          landEff * coverWeight +
          shrineBonus;
        if (score > bestAttackScore) {
          bestAttackScore = score;
          bestAttackAction = { type: 'SKILL', moveTo: dest, skillId: sid, targetCoord: { x: h.x, y: h.y } };
        }
      }
    }

    // 2. Evaluate basic attacks
    for (const h of heroes) {
      const dist = chroniclesManhattan(dest, h);
      if (dist < actor.minRange || dist > actor.maxRange) continue;
      if (bossHoldingDais && chroniclesManhattan(actor, dest) > 2) continue;
      const targetLand = CHRONICLES_TERRAIN_INFO[state.tiles[h.y][h.x].terrain].landEffect;
      const dmgEst = computePhysicalBaseDamage(actor, h, targetLand);
      const killBonus = dmgEst >= h.hp ? (isFlanker ? 58 : 48) : 0;
      const rangeSafety = isRanged ? (dist >= 2 ? 22 : -18) - adjMelee * 14 : 0;
      const score =
        28 +
        dmgEst * 2.2 +
        killBonus +
        targetPriorityBonus(h) +
        rangeSafety +
        landEff * coverWeight +
        shrineBonus;
      if (score > bestAttackScore) {
        bestAttackScore = score;
        bestAttackAction = { type: 'ATTACK', moveTo: dest, targetId: h.id };
      }
    }

    // 3. Movement positioning (only if not holding dais/post!)
    if (!bossHoldingDais && !garrisonHoldingPost) {
      let minDist = Infinity;
      for (const h of heroes) {
        const d = chroniclesManhattan(dest, h);
        if (d < minDist) minDist = d;
      }
      // Ranged units try to stop at ~3 tiles out rather than walking straight into melee range
      const distScore = isRanged
        ? minDist === 1
          ? -14
          : minDist <= 3
            ? 14
            : 14 - (minDist - 3) * 2
        : 12 - minDist * 2;
      const moveScore = distScore + landEff * (isVanguard ? 18 : 10) + shrineBonus;
      if (moveScore > bestMoveScore) {
        bestMoveScore = moveScore;
        bestMoveAction = { type: 'WAIT', moveTo: dest };
      }
    }
  }

  if (bestAttackAction) return bestAttackAction;
  if (bossHoldingDais || garrisonHoldingPost) {
    // Hold post / dais cleanly until heroes enter our engagement zone
    return { type: 'WAIT', moveTo: { x: actor.x, y: actor.y } };
  }
  return bestMoveAction;
}
