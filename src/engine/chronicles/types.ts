export type ChroniclesHeroId =
  | 'kaelen'
  | 'wren'
  | 'tilly'
  | 'mona'
  | 'percy'
  | 'sera'
  | 'rowan'
  | 'bram'
  | 'aldric'
  | 'lyra'
  | 'garrick'
  // Book II — The Sunken Crown (v11.0)
  | 'vespera'
  | 'corvus'
  | 'naya'
  // Book III — The Eclipse of Solaria (v11.5)
  | 'drakon'
  | 'solaris'
  | 'valen';

export type ChroniclesBook = 1 | 2 | 3;

export type ChroniclesAct =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15;

export type ChroniclesTerrain =
  | 'plains'
  | 'road'
  | 'woods'
  | 'hill'
  | 'water'
  | 'bridge'
  | 'ruins'
  | 'wall'
  | 'shrine';

export type ChroniclesBiome =
  | 'heartland'
  | 'coast'
  | 'canyon'
  | 'alpine'
  | 'obsidian'
  | 'interior'
  | 'jungle'
  | 'coral'
  | 'sky'
  | 'eclipse';

export type ChroniclesObjective = 'rout' | 'boss' | 'survive' | 'seize';

export interface ChroniclesChest {
  id: string;
  x: number;
  y: number;
  label: string;
  rewardXp: number;
  healPartyPct?: number;
  opened?: boolean;
}

export type GrowthGrade = 'S' | 'A' | 'B' | 'C';

export type SkillAreaShape = 'single' | 'cross' | 'diamond' | 'line3' | 'ring8';

export type SkillTargetKind = 'enemy' | 'ally' | 'self';

export type SkillElement = 'physical' | 'fire' | 'ice' | 'lightning' | 'holy' | 'wind';

export interface ChroniclesSkillDef {
  id: string;
  name: string;
  mpCost: number;
  minRange: number;
  maxRange: number;
  area: SkillAreaShape;
  targetKind: SkillTargetKind;
  element: SkillElement;
  /** Fixed magic power (ignores physical DEF) OR physical multiplier if physicalMult is set */
  power: number;
  physicalMult?: number;
  /** Optional % of target DEF (and terrain cover) ignored by this physical/hybrid skill (e.g. 70 for Thunder Lance) */
  ignoreDefPct?: number;
  /** Optional critical-hit chance multiplier (e.g. 2 = double crit chance, up to 50%) */
  critMult?: number;
  /** Optional bonus multiplier vs flying enemies (e.g. Rowan's Sky Piercer) */
  bonusVsFlyerMult?: number;
  /** Optional heal amount (flat or % of max HP if healPct is set) */
  healAmount?: number;
  /** Optional caster-level scaling added to healAmount (+healPerLevel * level) */
  healPerLevel?: number;
  healPct?: number;
  /** Optional buff/debuff applied for 2 rounds */
  buffAtkPct?: number;
  buffDefPct?: number;
  debuffAgi?: number;
  debuffMov?: number;
  debuffDefPct?: number;
  /** Special Egress retreat (retreat to Camp keeping all XP) */
  isEgress?: boolean;
  description: string;
}

export interface ChroniclesHeroBook {
  id: ChroniclesHeroId;
  name: string;
  isLeader?: boolean;
  baseClass: string;
  promotedClass: string;
  /** Book II Tier-2 Ascension class title (Lv 30+) */
  ascendedClass?: string;
  /** Book III Tier-3 Paragon class title (Lv 46+) */
  paragonClass?: string;
  portraitUrl: string;
  accentColor: string;
  roleSummary: string;
  flying?: boolean;
  amphibious?: boolean;
  minRange: number;
  maxRange: number;
  baseStats: {
    hp: number;
    mp: number;
    atk: number;
    def: number;
    agi: number;
    mov: number;
  };
  growths: {
    hp: GrowthGrade;
    mp: GrowthGrade;
    atk: GrowthGrade;
    def: GrowthGrade;
    agi: GrowthGrade;
  };
  /** Ordered list of skills learned by level (promotedOnly = Tier 1+, minPromotionTier = 1|2|3) */
  learnset: Array<{
    level: number;
    promotedOnly?: boolean;
    minPromotionTier?: 1 | 2 | 3;
    skillId: string;
  }>;
  /** Unlocked from battle number (1 = start, 26+ = Book II, 51+ = Book III) */
  joinsAtBattle: number;
  /** Canonical starting level when recruited (defaults to 1) */
  joinLevel?: number;
  /** Canonical starting promotion tier when recruited (0 = base, 1 = Promoted, 2 = Ascended, 3 = Paragon) */
  joinPromotionTier?: 0 | 1 | 2 | 3;
}

export interface ChroniclesRosterMember {
  heroId: ChroniclesHeroId;
  level: number;
  xp: number;
  promoted: boolean;
  /** 0 = base, 1 = Book I Promoted (Lv 10+), 2 = Book II Ascended (Lv 30+), 3 = Book III Paragon (Lv 46+) */
  promotionTier?: 0 | 1 | 2 | 3;
  maxHp: number;
  maxMp: number;
  atk: number;
  def: number;
  agi: number;
  mov: number;
}

export interface ChroniclesProgress {
  roster: Record<ChroniclesHeroId, ChroniclesRosterMember>;
  clearedBattleIds: string[];
  battlesPlayed: number;
  prologueSeen?: boolean;
  seenActInterludes?: number[];
  /** Preferred active battle squad (up to 11 heroes; Kaelen always deployed) */
  activeLineup?: ChroniclesHeroId[];
  /** v12.0 Book I Exploration: completed town hero recruitment quest IDs */
  completedQuests?: string[];
  /** v12.0 Book I Exploration: claimed hidden town micro-blessing IDs */
  claimedBlessings?: string[];
  /** v12.0 Book I Exploration: active Book I town ID */
  currentTownId?: string;
  /** v12.0 Book I Exploration: saved Kaelen position on the Solaria Overworld */
  overworldPos?: ChroniclesCoord;
}

export interface ChroniclesCoord {
  x: number;
  y: number;
}

export interface ChroniclesUnit {
  id: string;
  name: string;
  faction: 'party' | 'enemy';
  heroId?: ChroniclesHeroId;
  enemyArchetype?: string;
  isLeader?: boolean;
  isBoss?: boolean;
  className: string;
  portraitUrl: string;
  accentColor: string;
  level: number;
  xp: number;
  promoted?: boolean;
  promotionTier?: 0 | 1 | 2 | 3;
  flying?: boolean;
  amphibious?: boolean;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  atk: number;
  def: number;
  agi: number;
  mov: number;
  minRange: number;
  maxRange: number;
  skills: string[];
  x: number;
  y: number;
  actedThisRound: boolean;
  /** Temporary status buffs/debuffs (rounds remaining) */
  atkBuffPct?: number;
  defBuffPct?: number;
  agiMod?: number;
  movMod?: number;
  statusRounds?: number;
}

export interface ChroniclesTile {
  x: number;
  y: number;
  terrain: ChroniclesTerrain;
}

export interface ChroniclesCutawayHit {
  targetId: string;
  targetSpriteKey?: string;
  targetName: string;
  targetPortraitUrl: string;
  damage: number;
  healed: number;
  isCrit: boolean;
  isDouble?: boolean;
  targetHpBefore: number;
  targetHpAfter: number;
  targetMaxHp: number;
  ko: boolean;
  statusNote?: string;
  elementalTag?: 'weak' | 'resist';
}

export interface ChroniclesLevelUpEvent {
  heroId: ChroniclesHeroId;
  heroName: string;
  newLevel: number;
  gains: { hp: number; mp: number; atk: number; def: number; agi: number };
  learnedSkillId?: string;
  learnedSkillName?: string;
}

export interface ChroniclesCutawayEvent {
  id: number;
  backdropUrl: string;
  actorId: string;
  actorSpriteKey?: string;
  actorName: string;
  actorClass: string;
  actorFaction: 'party' | 'enemy';
  actorPortraitUrl: string;
  actorAccentColor: string;
  skillName: string;
  element: SkillElement;
  hits: ChroniclesCutawayHit[];
  counterHit?: {
    damage: number;
    actorHpBefore: number;
    actorHpAfter: number;
    actorMaxHp: number;
    ko: boolean;
  };
  xpGained: number;
  levelUps: ChroniclesLevelUpEvent[];
}

export interface ChroniclesBattleDef {
  id: string;
  number: number;
  book?: ChroniclesBook;
  act: ChroniclesAct;
  biome: ChroniclesBiome;
  recommendedLevel: number;
  softCapLevel: number;
  objective: ChroniclesObjective;
  surviveRounds?: number;
  seizeCoord?: ChroniclesCoord;
  chests?: ChroniclesChest[];
  title: string;
  subtitle: string;
  backdropUrl: string;
  introLines: Array<{ speaker: string; portraitUrl: string; text: string }>;
  victoryLines: Array<{ speaker: string; portraitUrl: string; text: string }>;
  grid: string[];
  partySpawns: ChroniclesCoord[];
  maxPartySize: number;
  enemies: Array<{
    id: string;
    name: string;
    archetype: string;
    className: string;
    portraitUrl: string;
    accentColor: string;
    isBoss?: boolean;
    flying?: boolean;
    amphibious?: boolean;
    level: number;
    hp: number;
    mp: number;
    atk: number;
    def: number;
    agi: number;
    mov: number;
    minRange: number;
    maxRange: number;
    skills: string[];
    x: number;
    y: number;
  }>;
}

export interface ChroniclesVictoryXpEntry {
  heroId: ChroniclesHeroId;
  levelBefore: number;
  xpBefore: number;
  xpGained: number;
  levelAfter: number;
  xpAfter: number;
  leveledUp: boolean;
  catchUpSurge?: boolean;
  /** Extra XP funneled from capped allies' overflow combat & victory XP pool */
  pooledXp?: number;
  benched?: boolean;
}

export interface ChroniclesBattleState {
  battleId: string;
  battleNumber?: number;
  book?: ChroniclesBook;
  act: ChroniclesAct;
  biome: ChroniclesBiome;
  recommendedLevel: number;
  softCapLevel: number;
  objective: ChroniclesObjective;
  surviveRounds?: number;
  seizeCoord?: ChroniclesCoord;
  chests: ChroniclesChest[];
  title: string;
  backdropUrl: string;
  width: number;
  height: number;
  tiles: ChroniclesTile[][];
  units: ChroniclesUnit[];
  round: number;
  /** Ordered unit IDs remaining to act in this round (sorted by AGI descending) */
  turnQueue: string[];
  activeUnitId: string | null;
  rngState: number;
  status: 'active' | 'victory' | 'retreat';
  log: string[];
  lastCutaway: ChroniclesCutawayEvent | null;
  recentLevelUps?: ChroniclesLevelUpEvent[];
  victoryLevelUps?: ChroniclesLevelUpEvent[];
  /** Overflow combat XP banked by soft-capped heroes during battle to funnel to lagging allies */
  overflowXpPool?: number;
  totalPooledXpDistributed?: number;
  victoryXpSummary?: ChroniclesVictoryXpEntry[];
  cutawaySeq: number;
}
