import type {
  ChroniclesHeroBook,
  ChroniclesHeroId,
  ChroniclesLevelUpEvent,
  ChroniclesProgress,
  ChroniclesRosterMember,
  ChroniclesSkillDef,
  ChroniclesTerrain,
  GrowthGrade,
} from '@/engine/chronicles/types';

export const CHRONICLES_TERRAIN_INFO: Record<
  ChroniclesTerrain,
  { name: string; landEffect: number; moveCost: number | null; description: string }
> = {
  plains: { name: 'Meadow', landEffect: 0.1, moveCost: 1, description: '10% Land Effect. Open ground.' },
  road: { name: 'Stone Road', landEffect: 0, moveCost: 1, description: '0% Land Effect. Swift footing.' },
  bridge: { name: 'Bridge', landEffect: 0, moveCost: 1, description: '0% Land Effect. River crossing.' },
  woods: { name: 'Forest', landEffect: 0.25, moveCost: 2, description: '25% Land Effect. Strong cover.' },
  hill: { name: 'Highland', landEffect: 0.3, moveCost: 2, description: '30% Land Effect. Defensive ridge.' },
  ruins: { name: 'Stone Ruins', landEffect: 0.25, moveCost: 1, description: '25% Land Effect. Ancient pillar cover.' },
  shrine: {
    name: 'Healing Shrine',
    landEffect: 0.2,
    moveCost: 1,
    description: '20% Land Effect. Ending a turn here restores +40% HP & +4 MP!',
  },
  water: { name: 'Deep Water', landEffect: 0, moveCost: null, description: 'Impassable except to Flyers.' },
  wall: { name: 'Fortress Wall', landEffect: 0, moveCost: null, description: 'Solid stone wall.' },
};

export const CHRONICLES_SKILLS: Record<string, ChroniclesSkillDef> = {
  sun_slash: {
    id: 'sun_slash',
    name: 'Sun Slash',
    mpCost: 2,
    minRange: 1,
    maxRange: 1,
    area: 'single',
    targetKind: 'enemy',
    element: 'physical',
    power: 0,
    physicalMult: 1.35,
    description: 'Radiant blade strike dealing 1.35× physical damage.',
  },
  egress: {
    id: 'egress',
    name: 'Egress',
    mpCost: 2,
    minRange: 0,
    maxRange: 0,
    area: 'single',
    targetKind: 'self',
    element: 'holy',
    power: 0,
    isEgress: true,
    description: 'Retreat safely to Camp keeping every point of XP and Level-Up earned.',
  },
  inspire: {
    id: 'inspire',
    name: 'Inspire',
    mpCost: 4,
    minRange: 0,
    maxRange: 2,
    area: 'cross',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    buffAtkPct: 20,
    description: 'Boosts allied ATK +20% in a cross (+) area for 2 rounds.',
  },
  dawnbreaker: {
    id: 'dawnbreaker',
    name: 'Dawnbreaker',
    mpCost: 6,
    minRange: 1,
    maxRange: 2,
    area: 'cross',
    targetKind: 'enemy',
    element: 'holy',
    power: 24,
    description: 'Promoted Hero art: solar shockwave dealing 24 radiant damage in a cross (+).',
  },
  shield_bash: {
    id: 'shield_bash',
    name: 'Shield Bash',
    mpCost: 2,
    minRange: 1,
    maxRange: 1,
    area: 'single',
    targetKind: 'enemy',
    element: 'physical',
    power: 0,
    physicalMult: 1.2,
    debuffAgi: 3,
    description: '1.2× melee strike that staggers the foe (−3 AGI for 2 rounds).',
  },
  rally_cry: {
    id: 'rally_cry',
    name: 'Rally Cry',
    mpCost: 3,
    minRange: 0,
    maxRange: 1,
    area: 'cross',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    buffDefPct: 25,
    description: 'Raises allied DEF +25% in a cross (+) area for 2 rounds.',
  },
  aegis_guard: {
    id: 'aegis_guard',
    name: 'Aegis Guard',
    mpCost: 3,
    minRange: 0,
    maxRange: 1,
    area: 'single',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    healPct: 40,
    buffDefPct: 20,
    description: 'Restores 40% max HP and grants +20% DEF to self or adjacent ally.',
  },
  gallop_strike: {
    id: 'gallop_strike',
    name: 'Gallop Strike',
    mpCost: 2,
    minRange: 1,
    maxRange: 2,
    area: 'single',
    targetKind: 'enemy',
    element: 'physical',
    power: 0,
    physicalMult: 1.35,
    description: '1–2 tile lance charge dealing 1.35× physical damage.',
  },
  thunder_lance: {
    id: 'thunder_lance',
    name: 'Thunder Lance',
    mpCost: 4,
    minRange: 1,
    maxRange: 2,
    area: 'single',
    targetKind: 'enemy',
    element: 'lightning',
    power: 19,
    description: 'Lightning-charged spear thrust ignoring physical DEF (19 power).',
  },
  blaze_1: {
    id: 'blaze_1',
    name: 'Blaze 1',
    mpCost: 3,
    minRange: 1,
    maxRange: 2,
    area: 'single',
    targetKind: 'enemy',
    element: 'fire',
    power: 13,
    description: 'Single-target solar flame (13 fire damage, ignores physical DEF).',
  },
  freeze_1: {
    id: 'freeze_1',
    name: 'Freeze 1',
    mpCost: 4,
    minRange: 1,
    maxRange: 2,
    area: 'single',
    targetKind: 'enemy',
    element: 'ice',
    power: 16,
    description: 'Piercing ice shard (16 ice damage, ignores physical DEF).',
  },
  blaze_2: {
    id: 'blaze_2',
    name: 'Blaze 2',
    mpCost: 6,
    minRange: 1,
    maxRange: 2,
    area: 'cross',
    targetKind: 'enemy',
    element: 'fire',
    power: 19,
    description: 'Cross (+) AoE firestorm dealing 19 fire damage to all foes in area!',
  },
  freeze_2: {
    id: 'freeze_2',
    name: 'Freeze 2',
    mpCost: 7,
    minRange: 1,
    maxRange: 2,
    area: 'cross',
    targetKind: 'enemy',
    element: 'ice',
    power: 22,
    description: 'Cross (+) AoE blizzard dealing 22 ice damage to all foes in area!',
  },
  blaze_3: {
    id: 'blaze_3',
    name: 'Blaze 3',
    mpCost: 10,
    minRange: 1,
    maxRange: 3,
    area: 'diamond',
    targetKind: 'enemy',
    element: 'fire',
    power: 28,
    description: 'Promoted Wizard spell: massive diamond (◇) solar inferno (28 damage)!',
  },
  gale_swoop: {
    id: 'gale_swoop',
    name: 'Gale Swoop',
    mpCost: 2,
    minRange: 1,
    maxRange: 1,
    area: 'single',
    targetKind: 'enemy',
    element: 'wind',
    power: 0,
    physicalMult: 1.35,
    description: 'High-speed aerial strike dealing 1.35× physical damage.',
  },
  tailwind: {
    id: 'tailwind',
    name: 'Tailwind',
    mpCost: 3,
    minRange: 0,
    maxRange: 2,
    area: 'cross',
    targetKind: 'ally',
    element: 'wind',
    power: 0,
    buffAtkPct: 15,
    description: 'Lifts allied morale & speed (+15% ATK in cross area for 2 rounds).',
  },
  heal_1: {
    id: 'heal_1',
    name: 'Heal 1',
    mpCost: 3,
    minRange: 0,
    maxRange: 2,
    area: 'single',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    healAmount: 15,
    description: 'Restores 15 HP to an ally within 2 tiles.',
  },
  slow: {
    id: 'slow',
    name: 'Slow',
    mpCost: 3,
    minRange: 1,
    maxRange: 2,
    area: 'single',
    targetKind: 'enemy',
    element: 'holy',
    power: 0,
    debuffAgi: 4,
    description: 'Slows an enemy (−4 AGI for 2 rounds), delaying their turn.',
  },
  heal_2: {
    id: 'heal_2',
    name: 'Heal 2',
    mpCost: 5,
    minRange: 0,
    maxRange: 2,
    area: 'single',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    healAmount: 28,
    description: 'Restores 28 HP to an ally within 2 tiles.',
  },
  aura_1: {
    id: 'aura_1',
    name: 'Aura 1',
    mpCost: 7,
    minRange: 0,
    maxRange: 2,
    area: 'cross',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    healAmount: 16,
    description: 'Party heal restoring 16 HP to all allies in a cross (+) area!',
  },
  aura_2: {
    id: 'aura_2',
    name: 'Aura 2',
    mpCost: 11,
    minRange: 0,
    maxRange: 3,
    area: 'diamond',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    healAmount: 26,
    description: 'Promoted Vicar spell: restores 26 HP across a wide diamond (◇) area!',
  },
  sky_piercer: {
    id: 'sky_piercer',
    name: 'Sky Piercer',
    mpCost: 2,
    minRange: 2,
    maxRange: 3,
    area: 'single',
    targetKind: 'enemy',
    element: 'physical',
    power: 0,
    physicalMult: 1.25,
    bonusVsFlyerMult: 1.5,
    description: '2–3 tile arrow shot (1.25× dmg; devastating 1.85× vs Flyers!).',
  },
  pinning_shot: {
    id: 'pinning_shot',
    name: 'Pinning Shot',
    mpCost: 2,
    minRange: 2,
    maxRange: 3,
    area: 'single',
    targetKind: 'enemy',
    element: 'physical',
    power: 0,
    physicalMult: 1.1,
    debuffMov: 2,
    description: 'Ranged arrow that pins the target (−2 MOV for 2 rounds).',
  },
  heavy_cleave: {
    id: 'heavy_cleave',
    name: 'Heavy Cleave',
    mpCost: 2,
    minRange: 1,
    maxRange: 1,
    area: 'single',
    targetKind: 'enemy',
    element: 'physical',
    power: 0,
    physicalMult: 1.4,
    description: 'Crushing battleaxe swing dealing 1.4× physical damage.',
  },
  second_wind: {
    id: 'second_wind',
    name: 'Second Wind',
    mpCost: 2,
    minRange: 0,
    maxRange: 0,
    area: 'single',
    targetKind: 'self',
    element: 'holy',
    power: 0,
    healPct: 50,
    description: 'Bram catches his breath, restoring 50% of his max HP.',
  },
  armor_crush: {
    id: 'armor_crush',
    name: 'Armor Crush',
    mpCost: 3,
    minRange: 1,
    maxRange: 1,
    area: 'single',
    targetKind: 'enemy',
    element: 'physical',
    power: 0,
    physicalMult: 1.2,
    debuffDefPct: 30,
    description: 'Shatters enemy armor (−30% DEF for 2 rounds).',
  },
  boost_1: {
    id: 'boost_1',
    name: 'Boost 1',
    mpCost: 4,
    minRange: 0,
    maxRange: 2,
    area: 'cross',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    buffAtkPct: 20,
    buffDefPct: 20,
    description: 'Empowers allies in a cross (+) with +20% ATK & +20% DEF for 2 rounds!',
  },
  bolt_1: {
    id: 'bolt_1',
    name: 'Bolt 1',
    mpCost: 4,
    minRange: 1,
    maxRange: 3,
    area: 'single',
    targetKind: 'enemy',
    element: 'lightning',
    power: 15,
    description: '3-tile lightning strike dealing 15 magic damage.',
  },
  bolt_2: {
    id: 'bolt_2',
    name: 'Bolt 2',
    mpCost: 7,
    minRange: 1,
    maxRange: 3,
    area: 'cross',
    targetKind: 'enemy',
    element: 'lightning',
    power: 21,
    description: 'Cross (+) AoE thunderbolt dealing 21 magic damage!',
  },
  bolt_3: {
    id: 'bolt_3',
    name: 'Bolt 3',
    mpCost: 11,
    minRange: 1,
    maxRange: 3,
    area: 'diamond',
    targetKind: 'enemy',
    element: 'lightning',
    power: 30,
    description: 'Promoted Archmage spell: massive diamond (◇) storm (30 damage)!',
  },
};

export const CHRONICLES_HERO_BOOKS: Record<ChroniclesHeroId, ChroniclesHeroBook> = {
  kaelen: {
    id: 'kaelen',
    name: 'Kaelen',
    isLeader: true,
    baseClass: 'Blade Squire',
    promotedClass: 'Dawn Hero',
    portraitUrl: './portraits/kaelen.jpg',
    accentColor: '#3b82f6',
    roleSummary: 'Chronicles Leader • Balanced Swordfighter & Tactical Anchor',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 23, mp: 10, atk: 12, def: 9, agi: 10, mov: 5 },
    growths: { hp: 'A', mp: 'B', atk: 'A', def: 'A', agi: 'A' },
    learnset: [
      { level: 1, skillId: 'sun_slash' },
      { level: 2, skillId: 'egress' },
      { level: 5, skillId: 'inspire' },
      { level: 10, promotedOnly: true, skillId: 'dawnbreaker' },
    ],
    joinsAtBattle: 1,
  },
  wren: {
    id: 'wren',
    name: 'Wren',
    baseClass: 'Shield Warden',
    promotedClass: 'Dawn Paladin',
    portraitUrl: './portraits/wren.jpg',
    accentColor: '#eab308',
    roleSummary: 'Frontline Protector • High Defense & Party Shielding',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 25, mp: 9, atk: 11, def: 11, agi: 8, mov: 5 },
    growths: { hp: 'A', mp: 'B', atk: 'B', def: 'S', agi: 'B' },
    learnset: [
      { level: 1, skillId: 'shield_bash' },
      { level: 3, skillId: 'rally_cry' },
      { level: 6, skillId: 'aegis_guard' },
    ],
    joinsAtBattle: 1,
  },
  tilly: {
    id: 'tilly',
    name: 'Tilly',
    baseClass: 'Lancer',
    promotedClass: 'Thunder Paladin',
    portraitUrl: './portraits/tilly.jpg',
    accentColor: '#60a5fa',
    roleSummary: 'High-MOV Cavalry • 1–2 Tile Spear Reach',
    minRange: 1,
    maxRange: 2,
    baseStats: { hp: 22, mp: 8, atk: 13, def: 8, agi: 11, mov: 7 },
    growths: { hp: 'B', mp: 'C', atk: 'S', def: 'B', agi: 'A' },
    learnset: [
      { level: 1, skillId: 'gallop_strike' },
      { level: 5, skillId: 'thunder_lance' },
    ],
    joinsAtBattle: 1,
  },
  mona: {
    id: 'mona',
    name: 'Mona',
    baseClass: 'Solar Mage',
    promotedClass: 'Arch Wizard',
    portraitUrl: './portraits/mona.jpg',
    accentColor: '#a855f7',
    roleSummary: 'Arcane Blaster • Ignores Physical DEF & Cross/Diamond AoE',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 16, mp: 18, atk: 7, def: 5, agi: 9, mov: 5 },
    growths: { hp: 'C', mp: 'S', atk: 'C', def: 'C', agi: 'B' },
    learnset: [
      { level: 1, skillId: 'blaze_1' },
      { level: 3, skillId: 'freeze_1' },
      { level: 4, skillId: 'blaze_2' },
      { level: 7, skillId: 'freeze_2' },
      { level: 10, promotedOnly: true, skillId: 'blaze_3' },
    ],
    joinsAtBattle: 1,
  },
  percy: {
    id: 'percy',
    name: 'Percy',
    baseClass: 'Sky Rider',
    promotedClass: 'Sky Lord',
    portraitUrl: './portraits/percy.jpg',
    accentColor: '#38bdf8',
    roleSummary: 'Flying Skirmisher • Ignores Terrain & Fastest AGI',
    flying: true,
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 20, mp: 8, atk: 12, def: 7, agi: 14, mov: 6 },
    growths: { hp: 'B', mp: 'C', atk: 'A', def: 'B', agi: 'S' },
    learnset: [
      { level: 1, skillId: 'gale_swoop' },
      { level: 4, skillId: 'tailwind' },
    ],
    joinsAtBattle: 1,
  },
  sera: {
    id: 'sera',
    name: 'Sera',
    baseClass: 'Sun Cleric',
    promotedClass: 'High Vicar',
    portraitUrl: './portraits/sera.jpg',
    accentColor: '#fbbf24',
    roleSummary: 'Dedicated Healer • Heal, Slow & Cross-Area Party Aura',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 18, mp: 20, atk: 7, def: 7, agi: 8, mov: 5 },
    growths: { hp: 'B', mp: 'S', atk: 'C', def: 'B', agi: 'B' },
    learnset: [
      { level: 1, skillId: 'heal_1' },
      { level: 3, skillId: 'slow' },
      { level: 5, skillId: 'heal_2' },
      { level: 6, skillId: 'aura_1' },
      { level: 10, promotedOnly: true, skillId: 'aura_2' },
    ],
    joinsAtBattle: 1,
  },
  rowan: {
    id: 'rowan',
    name: 'Rowan',
    baseClass: 'Ranger',
    promotedClass: 'Grand Sniper',
    portraitUrl: './portraits/rowan.jpg',
    accentColor: '#22c55e',
    roleSummary: 'Longbow Marksman • 2–3 Tile Range & Anti-Air Specialist',
    minRange: 2,
    maxRange: 3,
    baseStats: { hp: 19, mp: 8, atk: 12, def: 6, agi: 12, mov: 5 },
    growths: { hp: 'B', mp: 'C', atk: 'A', def: 'C', agi: 'A' },
    learnset: [
      { level: 1, skillId: 'sky_piercer' },
      { level: 4, skillId: 'pinning_shot' },
    ],
    joinsAtBattle: 2,
  },
  bram: {
    id: 'bram',
    name: 'Bram',
    baseClass: 'Ironbreaker',
    promotedClass: 'War Gladiator',
    portraitUrl: './portraits/bram.jpg',
    accentColor: '#f97316',
    roleSummary: 'Axe Juggernaut • Massive HP, Armor Crush & Second Wind',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 29, mp: 6, atk: 14, def: 11, agi: 6, mov: 4 },
    growths: { hp: 'S', mp: 'C', atk: 'S', def: 'S', agi: 'C' },
    learnset: [
      { level: 1, skillId: 'heavy_cleave' },
      { level: 3, skillId: 'second_wind' },
      { level: 5, skillId: 'armor_crush' },
    ],
    joinsAtBattle: 2,
  },
  aldric: {
    id: 'aldric',
    name: 'Elder Aldric',
    baseClass: 'High Sage',
    promotedClass: 'Grand Archmage',
    portraitUrl: './portraits/sage.jpg',
    accentColor: '#818cf8',
    roleSummary: 'Tactical Arch-Sage • Boost Aura & 3-Tile Lightning Bolts',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 18, mp: 20, atk: 8, def: 7, agi: 11, mov: 5 },
    growths: { hp: 'C', mp: 'S', atk: 'C', def: 'B', agi: 'A' },
    learnset: [
      { level: 1, skillId: 'boost_1' },
      { level: 1, skillId: 'bolt_1' },
      { level: 5, skillId: 'bolt_2' },
      { level: 10, promotedOnly: true, skillId: 'bolt_3' },
    ],
    joinsAtBattle: 3,
  },
};

export const CHRONICLES_HERO_ORDER: ChroniclesHeroId[] = [
  'kaelen',
  'wren',
  'tilly',
  'mona',
  'percy',
  'sera',
  'rowan',
  'bram',
  'aldric',
];

export function getUnlockedSkillsForHero(
  heroId: ChroniclesHeroId,
  level: number,
  promoted: boolean
): string[] {
  const book = CHRONICLES_HERO_BOOKS[heroId];
  return book.learnset
    .filter((entry) => level >= entry.level && (!entry.promotedOnly || promoted))
    .map((entry) => entry.skillId);
}

export function createInitialChroniclesProgress(): ChroniclesProgress {
  const roster = {} as Record<ChroniclesHeroId, ChroniclesRosterMember>;
  for (const id of CHRONICLES_HERO_ORDER) {
    const b = CHRONICLES_HERO_BOOKS[id];
    roster[id] = {
      heroId: id,
      level: 1,
      xp: 0,
      promoted: false,
      maxHp: b.baseStats.hp,
      maxMp: b.baseStats.mp,
      atk: b.baseStats.atk,
      def: b.baseStats.def,
      agi: b.baseStats.agi,
      mov: b.baseStats.mov,
    };
  }
  return {
    roster,
    clearedBattleIds: [],
    battlesPlayed: 0,
  };
}

function growthGain(grade: GrowthGrade, stat: 'hp' | 'mp' | 'stat', roll0to99: number): number {
  if (stat === 'hp') {
    const base = grade === 'S' ? 4 : grade === 'A' ? 3 : grade === 'B' ? 2 : 1;
    return base + (roll0to99 < 40 ? 1 : 0);
  }
  if (stat === 'mp') {
    const base = grade === 'S' ? 3 : grade === 'A' ? 2 : grade === 'B' ? 1 : 0;
    return base + (roll0to99 < (grade === 'C' ? 35 : 45) ? 1 : 0);
  }
  const base = grade === 'S' ? 2 : grade === 'A' ? 1 : grade === 'B' ? 1 : 0;
  const bonusChance = grade === 'S' ? 50 : grade === 'A' ? 65 : grade === 'B' ? 25 : 40;
  return base + (roll0to99 < bonusChance ? 1 : 0);
}

/**
 * Grants XP to a Chronicles roster member, processing 1 or more Level-Ups cleanly.
 */
export function awardHeroXp(
  member: ChroniclesRosterMember,
  xpGain: number,
  seed: number
): { updated: ChroniclesRosterMember; levelUps: ChroniclesLevelUpEvent[] } {
  const updated: ChroniclesRosterMember = { ...member, xp: member.xp + xpGain };
  const book = CHRONICLES_HERO_BOOKS[member.heroId];
  const levelUps: ChroniclesLevelUpEvent[] = [];
  let cursor = Math.abs(seed ^ (updated.level * 7919)) >>> 0;
  const nextRoll = () => {
    cursor = (cursor * 1664525 + 1013904223) >>> 0;
    return cursor % 100;
  };

  while (updated.xp >= 100 && updated.level < 20) {
    updated.xp -= 100;
    updated.level += 1;
    const gains = {
      hp: growthGain(book.growths.hp, 'hp', nextRoll()),
      mp: growthGain(book.growths.mp, 'mp', nextRoll()),
      atk: growthGain(book.growths.atk, 'stat', nextRoll()),
      def: growthGain(book.growths.def, 'stat', nextRoll()),
      agi: growthGain(book.growths.agi, 'stat', nextRoll()),
    };
    updated.maxHp += gains.hp;
    updated.maxMp += gains.mp;
    updated.atk += gains.atk;
    updated.def += gains.def;
    updated.agi += gains.agi;

    const newLearn = book.learnset.find(
      (l) => l.level === updated.level && (!l.promotedOnly || updated.promoted)
    );
    levelUps.push({
      heroId: member.heroId,
      heroName: book.name,
      newLevel: updated.level,
      gains,
      learnedSkillName: newLearn ? CHRONICLES_SKILLS[newLearn.skillId]?.name : undefined,
    });
  }

  return { updated, levelUps };
}

/**
 * Promotes a Lv 10+ Chronicles hero at the Camp Sanctuary (+stat boost, +1 MOV, promoted class & skills).
 */
export function promoteChroniclesHero(member: ChroniclesRosterMember): ChroniclesRosterMember {
  if (member.promoted || member.level < 10) return member;
  return {
    ...member,
    promoted: true,
    maxHp: member.maxHp + 6,
    maxMp: member.maxMp + 4,
    atk: member.atk + 3,
    def: member.def + 3,
    agi: member.agi + 2,
    mov: member.mov + 1,
  };
}
