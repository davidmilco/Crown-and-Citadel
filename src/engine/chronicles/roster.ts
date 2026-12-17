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
  water: { name: 'Deep Water', landEffect: 0, moveCost: null, description: 'Impassable except to Flyers & Amphibious units.' },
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
  shield_crash: {
    id: 'shield_crash',
    name: 'Shield Crash',
    mpCost: 5,
    minRange: 1,
    maxRange: 1,
    area: 'line3',
    targetKind: 'enemy',
    element: 'holy',
    power: 24,
    debuffDefPct: 15,
    description: 'Radiant shield slam piercing 3 tiles in a straight line (ignores DEF & −15% DEF)!',
  },
  whirlwind_axe: {
    id: 'whirlwind_axe',
    name: 'Whirlwind Axe',
    mpCost: 5,
    minRange: 0,
    maxRange: 0,
    area: 'ring8',
    targetKind: 'enemy',
    element: 'physical',
    power: 0,
    physicalMult: 1.25,
    description: '360° spinning axe cleaving all 8 surrounding tiles (including diagonals) for 1.25× dmg!',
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
    critMult: 2,
    description: '1–2 tile lance charge dealing 1.35× physical damage with 2× Crit chance!',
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
    power: 0,
    physicalMult: 1.25,
    ignoreDefPct: 70,
    description: 'Lightning-charged spear thrust (1.25× ATK) piercing 70% of DEF & terrain cover!',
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
    mpCost: 16,
    minRange: 1,
    maxRange: 2,
    area: 'diamond',
    targetKind: 'enemy',
    element: 'fire',
    power: 28,
    description: 'Promoted Wizard spell: massive diamond (◇) solar inferno (28 dmg center, 80%/60% splash)!',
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
    healPerLevel: 0.9,
    description: 'Restores 15+ HP (scales with caster level) to an ally within 2 tiles.',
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
    healPerLevel: 1.8,
    description: 'Major heal restoring 28+ HP (strong caster-level scaling) to an ally within 2 tiles.',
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
    healPerLevel: 0.8,
    description: 'Party heal restoring 16+ HP (scales with level) to all allies in a cross (+) area!',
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
    healPerLevel: 1.3,
    description: 'Promoted Vicar spell: restores 26+ HP (scales with level) across a wide diamond (◇) area!',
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
    physicalMult: 1.4,
    critMult: 2,
    bonusVsFlyerMult: 1.6,
    description: '2–3 tile precision arrow (1.4× dmg, 2× Crit chance; devastating 2.24× vs Flyers!).',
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
    physicalMult: 1.2,
    debuffMov: 2,
    description: 'Ranged arrow (1.2× dmg) that pins the target (−2 MOV for 2 rounds).',
  },
  piercing_arrow: {
    id: 'piercing_arrow',
    name: 'Piercing Arrow',
    mpCost: 3,
    minRange: 2,
    maxRange: 3,
    area: 'single',
    targetKind: 'enemy',
    element: 'physical',
    power: 0,
    physicalMult: 1.3,
    critMult: 2,
    debuffDefPct: 25,
    description: 'Armor-piercing arrow (1.3× dmg, 2× Crit chance) that shreds −25% DEF for 2 rounds.',
  },
  rain_of_arrows: {
    id: 'rain_of_arrows',
    name: 'Rain of Arrows',
    mpCost: 5,
    minRange: 2,
    maxRange: 3,
    area: 'cross',
    targetKind: 'enemy',
    element: 'wind',
    power: 0,
    physicalMult: 1.25,
    bonusVsFlyerMult: 1.35,
    description: 'Grand Sniper volley: rains arrows across a cross (+) area at 2–3 range!',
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
    mpCost: 17,
    minRange: 1,
    maxRange: 2,
    area: 'diamond',
    targetKind: 'enemy',
    element: 'lightning',
    power: 30,
    description: 'Promoted Archmage spell: massive diamond (◇) storm (30 dmg center, 80%/60% splash)!',
  },
  frost_waltz: {
    id: 'frost_waltz',
    name: 'Frost Waltz',
    mpCost: 3,
    minRange: 1,
    maxRange: 1,
    area: 'single',
    targetKind: 'enemy',
    element: 'ice',
    power: 0,
    physicalMult: 1.4,
    critMult: 2,
    debuffAgi: 3,
    description: 'Crystalline rapier flourish (1.4× dmg, 2× Crit chance & −3 AGI for 2 rounds).',
  },
  iron_bastion: {
    id: 'iron_bastion',
    name: 'Iron Bastion',
    mpCost: 4,
    minRange: 0,
    maxRange: 2,
    area: 'cross',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    buffDefPct: 30,
    description: 'Warden Garrick’s fortress stance (+30% DEF in cross area for 2 rounds).',
  },
  // Book II & III — New Hero & Ascended / Paragon Ultimate Skills (v11.0–11.5)
  gale_slash: {
    id: 'gale_slash',
    name: 'Gale Slash',
    mpCost: 3,
    minRange: 1,
    maxRange: 1,
    area: 'single',
    targetKind: 'enemy',
    element: 'wind',
    power: 0,
    physicalMult: 1.45,
    critMult: 2,
    description: 'Swift corsair twin-cut dealing 1.45× wind-infused physical damage with 2× Crit chance!',
  },
  tidal_palm: {
    id: 'tidal_palm',
    name: 'Tidal Palm',
    mpCost: 3,
    minRange: 1,
    maxRange: 1,
    area: 'single',
    targetKind: 'enemy',
    element: 'ice',
    power: 0,
    physicalMult: 1.35,
    critMult: 2,
    debuffAgi: 3,
    description: 'Focused tide-monk strike (1.35× dmg, 2× Crit chance & −3 AGI for 2 rounds).',
  },
  eclipse_cleave: {
    id: 'eclipse_cleave',
    name: 'Eclipse Cleave',
    mpCost: 5,
    minRange: 1,
    maxRange: 1,
    area: 'single',
    targetKind: 'enemy',
    element: 'physical',
    power: 0,
    physicalMult: 1.65,
    critMult: 2,
    debuffDefPct: 20,
    description: 'Ascended melee art: devastating 1.65× strike with 2× Crit chance that cracks −20% DEF.',
  },
  aegis_bastion: {
    id: 'aegis_bastion',
    name: 'Aegis Bastion',
    mpCost: 5,
    minRange: 0,
    maxRange: 2,
    area: 'cross',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    healPct: 30,
    buffDefPct: 30,
    description: 'Ascended bulwark art: restores 30% HP & +30% DEF in a cross (+) area.',
  },
  blaze_4: {
    id: 'blaze_4',
    name: 'Blaze 4',
    mpCost: 19,
    minRange: 1,
    maxRange: 2,
    area: 'diamond',
    targetKind: 'enemy',
    element: 'fire',
    power: 42,
    description: 'Ascended solar supernova dealing 42 fire dmg at center (80%/60% splash) across a diamond (◇)!',
  },
  freeze_3: {
    id: 'freeze_3',
    name: 'Freeze 3',
    mpCost: 17,
    minRange: 1,
    maxRange: 2,
    area: 'diamond',
    targetKind: 'enemy',
    element: 'ice',
    power: 38,
    debuffDefPct: 20,
    description: 'Ascended glacial tempest dealing 38 ice dmg at center (80%/60% splash) & −20% DEF in a diamond (◇)!',
  },
  aura_3: {
    id: 'aura_3',
    name: 'Aura 3',
    mpCost: 13,
    minRange: 0,
    maxRange: 3,
    area: 'diamond',
    targetKind: 'ally',
    element: 'holy',
    power: 0,
    healAmount: 42,
    healPerLevel: 1.8,
    buffDefPct: 15,
    description: 'Ascended revival: restores 42+ HP (scales with level) & +15% DEF across a wide diamond (◇) area!',
  },
  dragon_dive: {
    id: 'dragon_dive',
    name: 'Dragon Dive',
    mpCost: 5,
    minRange: 1,
    maxRange: 2,
    area: 'cross',
    targetKind: 'enemy',
    element: 'fire',
    power: 0,
    physicalMult: 1.5,
    description: 'Astral Dragon Knight aerial dive dealing 1.5× fiery damage in a cross (+)!',
  },
  starfall: {
    id: 'starfall',
    name: 'Starfall',
    mpCost: 20,
    minRange: 1,
    maxRange: 2,
    area: 'diamond',
    targetKind: 'enemy',
    element: 'holy',
    power: 44,
    description: 'Paragon astral storm raining 44 radiant dmg at center (80%/60% splash) across a diamond (◇)!',
  },
  solar_judgment: {
    id: 'solar_judgment',
    name: 'Solar Judgment',
    mpCost: 8,
    minRange: 1,
    maxRange: 2,
    area: 'cross',
    targetKind: 'enemy',
    element: 'holy',
    power: 36,
    description: 'Paragon radiant blade wave dealing 36 holy damage in a cross (+) area!',
  },
};

export const CHRONICLES_HERO_BOOKS: Record<ChroniclesHeroId, ChroniclesHeroBook> = {
  kaelen: {
    id: 'kaelen',
    name: 'Kaelen',
    isLeader: true,
    baseClass: 'Blade Squire',
    promotedClass: 'Dawn Hero',
    ascendedClass: 'Dawnblade Sovereign',
    paragonClass: 'Solar Paragon',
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
      { level: 30, minPromotionTier: 2, skillId: 'eclipse_cleave' },
      { level: 46, minPromotionTier: 3, skillId: 'solar_judgment' },
    ],
    joinsAtBattle: 1,
  },
  wren: {
    id: 'wren',
    name: 'Wren',
    baseClass: 'Shield Warden',
    promotedClass: 'Dawn Paladin',
    ascendedClass: 'Aegis Grandmaster',
    paragonClass: 'Celestial Bulwark',
    portraitUrl: './portraits/wren.jpg',
    accentColor: '#eab308',
    roleSummary: 'Frontline Protector • High Defense & Party Shielding',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 25, mp: 9, atk: 12, def: 11, agi: 8, mov: 5 },
    growths: { hp: 'A', mp: 'B', atk: 'A', def: 'S', agi: 'B' },
    learnset: [
      { level: 1, skillId: 'shield_bash' },
      { level: 3, skillId: 'rally_cry' },
      { level: 6, skillId: 'aegis_guard' },
      { level: 10, promotedOnly: true, skillId: 'shield_crash' },
      { level: 30, minPromotionTier: 2, skillId: 'aegis_bastion' },
      { level: 46, minPromotionTier: 3, skillId: 'solar_judgment' },
    ],
    joinsAtBattle: 1,
  },
  tilly: {
    id: 'tilly',
    name: 'Tilly',
    baseClass: 'Lancer',
    promotedClass: 'Thunder Paladin',
    ascendedClass: 'Storm Cavalier',
    paragonClass: 'Astral Lancer',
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
      { level: 30, minPromotionTier: 2, skillId: 'eclipse_cleave' },
      { level: 46, minPromotionTier: 3, skillId: 'bolt_3' },
    ],
    joinsAtBattle: 1,
  },
  mona: {
    id: 'mona',
    name: 'Mona',
    baseClass: 'Solar Mage',
    promotedClass: 'Arch Wizard',
    ascendedClass: 'Solar Archsage',
    paragonClass: 'Nova Sovereign',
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
      { level: 30, minPromotionTier: 2, skillId: 'blaze_4' },
      { level: 46, minPromotionTier: 3, skillId: 'starfall' },
    ],
    joinsAtBattle: 1,
  },
  percy: {
    id: 'percy',
    name: 'Percy',
    baseClass: 'Sky Rider',
    promotedClass: 'Sky Lord',
    ascendedClass: 'Sky Seraph',
    paragonClass: 'Tempest Paragon',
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
      { level: 30, minPromotionTier: 2, skillId: 'gale_slash' },
      { level: 46, minPromotionTier: 3, skillId: 'dragon_dive' },
    ],
    joinsAtBattle: 1,
  },
  sera: {
    id: 'sera',
    name: 'Sera',
    baseClass: 'Sun Cleric',
    promotedClass: 'High Vicar',
    ascendedClass: 'Radiant Matriarch',
    paragonClass: 'Dawn Saint',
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
      { level: 30, minPromotionTier: 2, skillId: 'aura_3' },
      { level: 46, minPromotionTier: 3, skillId: 'starfall' },
    ],
    joinsAtBattle: 3,
    joinLevel: 3,
  },
  rowan: {
    id: 'rowan',
    name: 'Rowan',
    baseClass: 'Ranger',
    promotedClass: 'Grand Sniper',
    ascendedClass: 'Horizon Deadeye',
    paragonClass: 'Astral Bowmaster',
    portraitUrl: './portraits/rowan.jpg',
    accentColor: '#22c55e',
    roleSummary: 'Longbow Marksman • 2–3 Tile Range & Anti-Air Specialist',
    minRange: 2,
    maxRange: 3,
    baseStats: { hp: 19, mp: 10, atk: 14, def: 6, agi: 13, mov: 5 },
    growths: { hp: 'B', mp: 'B', atk: 'S', def: 'C', agi: 'S' },
    learnset: [
      { level: 1, skillId: 'sky_piercer' },
      { level: 4, skillId: 'pinning_shot' },
      { level: 7, skillId: 'piercing_arrow' },
      { level: 10, promotedOnly: true, skillId: 'rain_of_arrows' },
      { level: 30, minPromotionTier: 2, skillId: 'bolt_3' },
    ],
    joinsAtBattle: 5,
    joinLevel: 5,
  },
  bram: {
    id: 'bram',
    name: 'Bram',
    baseClass: 'Ironbreaker',
    promotedClass: 'War Gladiator',
    ascendedClass: 'Titan Berserker',
    paragonClass: 'Colossus Slayer',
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
      { level: 10, promotedOnly: true, skillId: 'whirlwind_axe' },
      { level: 30, minPromotionTier: 2, skillId: 'eclipse_cleave' },
      { level: 46, minPromotionTier: 3, skillId: 'solar_judgment' },
    ],
    joinsAtBattle: 6,
    joinLevel: 6,
  },
  aldric: {
    id: 'aldric',
    name: 'Elder Aldric',
    baseClass: 'High Sage',
    promotedClass: 'Grand Archmage',
    ascendedClass: 'Astral Hierophant',
    paragonClass: 'Keeper of Dawn',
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
      { level: 30, minPromotionTier: 2, skillId: 'freeze_3' },
      { level: 46, minPromotionTier: 3, skillId: 'starfall' },
    ],
    joinsAtBattle: 11,
    joinLevel: 9,
  },
  lyra: {
    id: 'lyra',
    name: 'Lyra',
    baseClass: 'Frost Dancer',
    promotedClass: 'Glacial Blade',
    ascendedClass: 'Rime Empress',
    paragonClass: 'Aurora Duelist',
    portraitUrl: './portraits/lyra.jpg',
    accentColor: '#38bdf8',
    roleSummary: 'Secret Recruit • High-AGI Ice Duelist & Crowd Controller',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 21, mp: 14, atk: 13, def: 7, agi: 15, mov: 6 },
    growths: { hp: 'B', mp: 'A', atk: 'A', def: 'C', agi: 'S' },
    learnset: [
      { level: 1, skillId: 'frost_waltz' },
      { level: 1, skillId: 'freeze_1' },
      { level: 6, skillId: 'freeze_2' },
      { level: 30, minPromotionTier: 2, skillId: 'freeze_3' },
      { level: 46, minPromotionTier: 3, skillId: 'eclipse_cleave' },
    ],
    joinsAtBattle: 16,
    joinLevel: 13,
    joinPromotionTier: 1,
  },
  garrick: {
    id: 'garrick',
    name: 'Warden Garrick',
    baseClass: 'Iron Warden',
    promotedClass: 'Grand Bulwark',
    ascendedClass: 'Citadel Sovereign',
    paragonClass: 'Immortal Shield',
    portraitUrl: './portraits/garrick.jpg',
    accentColor: '#f87171',
    roleSummary: 'Secret Recruit • Reformed Ironhold Vanguard & Shield Master',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 31, mp: 10, atk: 14, def: 13, agi: 8, mov: 5 },
    growths: { hp: 'S', mp: 'B', atk: 'A', def: 'S', agi: 'B' },
    learnset: [
      { level: 1, skillId: 'iron_bastion' },
      { level: 1, skillId: 'heavy_cleave' },
      { level: 6, skillId: 'armor_crush' },
      { level: 30, minPromotionTier: 2, skillId: 'aegis_bastion' },
      { level: 46, minPromotionTier: 3, skillId: 'eclipse_cleave' },
    ],
    joinsAtBattle: 18,
    joinLevel: 15,
    joinPromotionTier: 1,
  },
  // =========================================================================
  // BOOK II — THE SUNKEN CROWN RECRUITS (v11.0)
  // =========================================================================
  vespera: {
    id: 'vespera',
    name: 'Admiral Vespera',
    baseClass: 'Storm Archmage',
    promotedClass: 'Tempest Admiral',
    ascendedClass: 'Tempest Sovereign',
    paragonClass: 'Astral Stormlord',
    portraitUrl: './portraits/vespera_hero.jpg',
    accentColor: '#06b6d4',
    roleSummary: 'Book II Recruit • Redeemed Storm Archmage & Cryo/Lightning Specialist',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 20, mp: 22, atk: 8, def: 7, agi: 12, mov: 5 },
    growths: { hp: 'B', mp: 'S', atk: 'C', def: 'B', agi: 'A' },
    learnset: [
      { level: 1, skillId: 'bolt_2' },
      { level: 1, skillId: 'freeze_2' },
      { level: 10, promotedOnly: true, skillId: 'bolt_3' },
      { level: 30, minPromotionTier: 2, skillId: 'freeze_3' },
      { level: 46, minPromotionTier: 3, skillId: 'starfall' },
    ],
    joinsAtBattle: 30,
    joinLevel: 25,
    joinPromotionTier: 1,
  },
  corvus: {
    id: 'corvus',
    name: 'Captain Corvus',
    baseClass: 'Corsair Duelist',
    promotedClass: 'Sea Reaver',
    ascendedClass: 'Dreadnought Blade',
    paragonClass: 'Horizon Phantom',
    portraitUrl: './portraits/corvus.jpg',
    accentColor: '#14b8a6',
    roleSummary: 'Book II Recruit • Amphibious Corsair Skirmisher & High-Crit Striker',
    amphibious: true,
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 23, mp: 10, atk: 14, def: 8, agi: 15, mov: 6 },
    growths: { hp: 'B', mp: 'B', atk: 'S', def: 'B', agi: 'S' },
    learnset: [
      { level: 1, skillId: 'gale_slash' },
      { level: 1, skillId: 'tailwind' },
      { level: 30, minPromotionTier: 2, skillId: 'eclipse_cleave' },
      { level: 46, minPromotionTier: 3, skillId: 'dragon_dive' },
    ],
    joinsAtBattle: 34,
    joinLevel: 28,
    joinPromotionTier: 1,
  },
  naya: {
    id: 'naya',
    name: 'Sister Naya',
    baseClass: 'Tide Monk',
    promotedClass: 'Pearl Disciple',
    ascendedClass: 'Astral Martialist',
    paragonClass: 'Celestial Fist',
    portraitUrl: './portraits/naya.jpg',
    accentColor: '#2dd4bf',
    roleSummary: 'Book II Recruit • High-MOV Martial Brawler & Off-Healer',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 24, mp: 16, atk: 13, def: 10, agi: 13, mov: 6 },
    growths: { hp: 'A', mp: 'A', atk: 'A', def: 'A', agi: 'A' },
    learnset: [
      { level: 1, skillId: 'tidal_palm' },
      { level: 1, skillId: 'heal_2' },
      { level: 10, promotedOnly: true, skillId: 'aura_1' },
      { level: 30, minPromotionTier: 2, skillId: 'aura_3' },
      { level: 46, minPromotionTier: 3, skillId: 'solar_judgment' },
    ],
    joinsAtBattle: 39,
    joinLevel: 31,
    joinPromotionTier: 2,
  },
  // =========================================================================
  // BOOK III — THE ECLIPSE OF SOLARIA ANCIENT ALLIES (v11.5)
  // =========================================================================
  drakon: {
    id: 'drakon',
    name: 'Sir Drakon',
    baseClass: 'Dragon Rider',
    promotedClass: 'Sky Dragoon',
    ascendedClass: 'Astral Dragon Knight',
    paragonClass: 'Solar Wyrmlord',
    portraitUrl: './portraits/drakon.jpg',
    accentColor: '#f59e0b',
    roleSummary: 'Book III Ancient Ally • Armored Flying Dragon Knight & Aerial Breaker',
    flying: true,
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 28, mp: 14, atk: 15, def: 12, agi: 13, mov: 7 },
    growths: { hp: 'S', mp: 'B', atk: 'S', def: 'A', agi: 'A' },
    learnset: [
      { level: 1, skillId: 'dragon_dive' },
      { level: 1, skillId: 'thunder_lance' },
      { level: 30, minPromotionTier: 2, skillId: 'eclipse_cleave' },
      { level: 46, minPromotionTier: 3, skillId: 'solar_judgment' },
    ],
    joinsAtBattle: 53,
    joinLevel: 40,
    joinPromotionTier: 2,
  },
  solaris: {
    id: 'solaris',
    name: 'Oracle Aurelia',
    baseClass: 'Sun Oracle',
    promotedClass: 'Astral Seer',
    ascendedClass: 'Oracle of Dawn',
    paragonClass: 'Voice of the Sun',
    portraitUrl: './portraits/solaris.jpg',
    accentColor: '#fde047',
    roleSummary: 'Book III Ancient Ally • Supreme Radiant Mage & Full-Party Healer',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 21, mp: 24, atk: 9, def: 8, agi: 12, mov: 5 },
    growths: { hp: 'B', mp: 'S', atk: 'C', def: 'B', agi: 'A' },
    learnset: [
      { level: 1, skillId: 'aura_2' },
      { level: 1, skillId: 'blaze_3' },
      { level: 30, minPromotionTier: 2, skillId: 'aura_3' },
      { level: 46, minPromotionTier: 3, skillId: 'starfall' },
    ],
    joinsAtBattle: 58,
    joinLevel: 43,
    joinPromotionTier: 2,
  },
  valen: {
    id: 'valen',
    name: 'Bastion Valen',
    baseClass: 'Sun Construct',
    promotedClass: 'Solar Sentinel',
    ascendedClass: 'Sun-Forged Paladin',
    paragonClass: 'Eternal Colossus',
    portraitUrl: './portraits/valen.jpg',
    accentColor: '#fb923c',
    roleSummary: 'Book III Ancient Ally • Sun-Forged Golem Paladin & Unbreakable Tank',
    minRange: 1,
    maxRange: 1,
    baseStats: { hp: 34, mp: 12, atk: 15, def: 15, agi: 7, mov: 5 },
    growths: { hp: 'S', mp: 'B', atk: 'S', def: 'S', agi: 'C' },
    learnset: [
      { level: 1, skillId: 'aegis_bastion' },
      { level: 1, skillId: 'armor_crush' },
      { level: 30, minPromotionTier: 2, skillId: 'eclipse_cleave' },
      { level: 46, minPromotionTier: 3, skillId: 'solar_judgment' },
    ],
    joinsAtBattle: 63,
    joinLevel: 47,
    joinPromotionTier: 3,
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
  'lyra',
  'garrick',
  'vespera',
  'corvus',
  'naya',
  'drakon',
  'solaris',
  'valen',
];

export function getHeroPromotionTier(member: Pick<ChroniclesRosterMember, 'promoted' | 'promotionTier'>): 0 | 1 | 2 | 3 {
  if (member.promotionTier !== undefined) return member.promotionTier;
  return member.promoted ? 1 : 0;
}

export function getHeroClassName(
  book: ChroniclesHeroBook,
  member: Pick<ChroniclesRosterMember, 'promoted' | 'promotionTier'>
): string {
  const tier = getHeroPromotionTier(member);
  if (tier >= 3) return book.paragonClass ?? book.ascendedClass ?? book.promotedClass;
  if (tier >= 2) return book.ascendedClass ?? book.promotedClass;
  if (tier >= 1) return book.promotedClass;
  return book.baseClass;
}

export function getNextPromotionRequirement(
  member: Pick<ChroniclesRosterMember, 'level' | 'promoted' | 'promotionTier'>
): { nextTier: 1 | 2 | 3; requiredLevel: number; label: 'Promote' | 'Ascend' | 'Paragon' } | null {
  const tier = getHeroPromotionTier(member);
  if (tier === 0) return { nextTier: 1, requiredLevel: 10, label: 'Promote' };
  if (tier === 1) return { nextTier: 2, requiredLevel: 30, label: 'Ascend' };
  if (tier === 2) return { nextTier: 3, requiredLevel: 46, label: 'Paragon' };
  return null;
}

export function canPromoteChroniclesHero(
  member: Pick<ChroniclesRosterMember, 'level' | 'promoted' | 'promotionTier'>
): boolean {
  const req = getNextPromotionRequirement(member);
  return req !== null && member.level >= req.requiredLevel;
}

export function getUnlockedSkillsForHero(
  heroId: ChroniclesHeroId,
  level: number,
  promoted: boolean,
  promotionTier?: 0 | 1 | 2 | 3
): string[] {
  const book = CHRONICLES_HERO_BOOKS[heroId];
  const tier = promotionTier ?? (promoted ? 1 : 0);
  return book.learnset
    .filter((entry) => {
      if (level < entry.level) return false;
      const reqTier = entry.minPromotionTier ?? (entry.promotedOnly ? 1 : 0);
      return tier >= reqTier;
    })
    .map((entry) => entry.skillId);
}

export function createCanonicalHeroState(id: ChroniclesHeroId): ChroniclesRosterMember {
  const b = CHRONICLES_HERO_BOOKS[id];
  let member: ChroniclesRosterMember = {
    heroId: id,
    level: 1,
    xp: 0,
    promoted: false,
    promotionTier: 0,
    maxHp: b.baseStats.hp,
    maxMp: b.baseStats.mp,
    atk: b.baseStats.atk,
    def: b.baseStats.def,
    agi: b.baseStats.agi,
    mov: b.baseStats.mov,
  };
  const targetLv = b.joinLevel ?? 1;
  const targetTier = b.joinPromotionTier ?? 0;
  if (targetLv > 1) {
    member = awardHeroXp(member, (targetLv - 1) * 100, 4242 + id.length * 131 + b.joinsAtBattle * 17).updated;
  }
  while (getHeroPromotionTier(member) < targetTier && canPromoteChroniclesHero(member)) {
    member = promoteChroniclesHero(member);
  }
  return member;
}

export function createInitialChroniclesProgress(): ChroniclesProgress {
  const roster = {} as Record<ChroniclesHeroId, ChroniclesRosterMember>;
  for (const id of CHRONICLES_HERO_ORDER) {
    roster[id] = createCanonicalHeroState(id);
  }
  return {
    roster,
    clearedBattleIds: [],
    battlesPlayed: 0,
  };
}

/** Ensures legacy v10.x saves receive Book II/III heroes AND upgrades under-leveled late recruits to their canonical joinLevel & tier */
export function ensureChroniclesProgressRoster(progress: ChroniclesProgress): ChroniclesProgress {
  let mutated = false;
  const roster = { ...progress.roster };
  for (const id of CHRONICLES_HERO_ORDER) {
    const b = CHRONICLES_HERO_BOOKS[id];
    const minLv = b.joinLevel ?? 1;
    const minTier = b.joinPromotionTier ?? 0;
    if (!roster[id]) {
      roster[id] = createCanonicalHeroState(id);
      mutated = true;
      continue;
    }
    let m = roster[id];
    if (m.promotionTier === undefined) {
      m = { ...m, promotionTier: m.promoted ? 1 : 0 };
      mutated = true;
    }
    if (m.level < minLv) {
      const levelsNeeded = minLv - m.level;
      const savedXp = m.xp;
      m = awardHeroXp({ ...m, xp: 0 }, levelsNeeded * 100, 4242 + id.length * 131 + m.level * 37).updated;
      m = { ...m, xp: savedXp };
      mutated = true;
    }
    while (getHeroPromotionTier(m) < minTier && canPromoteChroniclesHero(m)) {
      m = promoteChroniclesHero(m);
      mutated = true;
    }
    // v13.1 C-grade survival floor for existing saves (casters & glass cannons)
    const lvOffset = Math.max(0, m.level - 1);
    const tierNow = getHeroPromotionTier(m);
    const promoHp = (tierNow >= 1 ? 6 : 0) + (tierNow >= 2 ? 8 : 0) + (tierNow >= 3 ? 10 : 0);
    const promoDef = (tierNow >= 1 ? 3 : 0) + (tierNow >= 2 ? 3 : 0) + (tierNow >= 3 ? 4 : 0);
    if (b.growths.hp === 'C') {
      const minHp = b.baseStats.hp + Math.round(lvOffset * 2.05) + promoHp;
      if (m.maxHp < minHp) {
        m = { ...m, maxHp: minHp };
        mutated = true;
      }
    }
    if (b.growths.def === 'C') {
      const minDef = b.baseStats.def + Math.round(lvOffset * 0.7) + promoDef;
      if (m.def < minDef) {
        m = { ...m, def: minDef };
        mutated = true;
      }
    }
    roster[id] = m;
  }
  return mutated ? { ...progress, roster } : progress;
}

function growthGain(grade: GrowthGrade, stat: 'hp' | 'mp' | 'def' | 'stat', roll0to99: number): number {
  if (stat === 'hp') {
    if (grade === 'C') return 2 + (roll0to99 < 15 ? 1 : 0);
    const base = grade === 'S' ? 4 : grade === 'A' ? 3 : 2;
    return base + (roll0to99 < 40 ? 1 : 0);
  }
  if (stat === 'mp') {
    const base = grade === 'S' ? 3 : grade === 'A' ? 2 : grade === 'B' ? 1 : 0;
    return base + (roll0to99 < (grade === 'C' ? 35 : 45) ? 1 : 0);
  }
  if (stat === 'def' && grade === 'C') {
    return roll0to99 < 75 ? 1 : 0;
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

  const tier = getHeroPromotionTier(updated);
  while (updated.xp >= 100 && updated.level < 60) {
    updated.xp -= 100;
    updated.level += 1;
    const gains = {
      hp: growthGain(book.growths.hp, 'hp', nextRoll()),
      mp: growthGain(book.growths.mp, 'mp', nextRoll()),
      atk: growthGain(book.growths.atk, 'stat', nextRoll()),
      def: growthGain(book.growths.def, 'def', nextRoll()),
      agi: growthGain(book.growths.agi, 'stat', nextRoll()),
    };
    updated.maxHp += gains.hp;
    updated.maxMp += gains.mp;
    updated.atk += gains.atk;
    updated.def += gains.def;
    updated.agi += gains.agi;

    const newLearn = book.learnset.find((l) => {
      const reqTier = l.minPromotionTier ?? (l.promotedOnly ? 1 : 0);
      return l.level === updated.level && tier >= reqTier;
    });
    levelUps.push({
      heroId: member.heroId,
      heroName: book.name,
      newLevel: updated.level,
      gains,
      learnedSkillId: newLearn?.skillId,
      learnedSkillName: newLearn ? CHRONICLES_SKILLS[newLearn.skillId]?.name : undefined,
    });
  }

  return { updated, levelUps };
}

/**
 * Promotes a Chronicles hero through 3 chapter tiers at the Camp Sanctuary:
 * - Tier 1 (Lv 10+): Book I Promotion (+6 HP, +4 MP, +3 ATK, +3 DEF, +2 AGI, +1 MOV)
 * - Tier 2 (Lv 30+): Book II Ascension (+8 HP, +5 MP, +4 ATK, +3 DEF, +3 AGI)
 * - Tier 3 (Lv 46+): Book III Paragon (+10 HP, +6 MP, +5 ATK, +4 DEF, +4 AGI)
 */
export function promoteChroniclesHero(member: ChroniclesRosterMember): ChroniclesRosterMember {
  const req = getNextPromotionRequirement(member);
  if (!req || member.level < req.requiredLevel) return member;
  if (req.nextTier === 1) {
    return {
      ...member,
      promoted: true,
      promotionTier: 1,
      maxHp: member.maxHp + 6,
      maxMp: member.maxMp + 4,
      atk: member.atk + 3,
      def: member.def + 3,
      agi: member.agi + 2,
      mov: member.mov + 1,
    };
  }
  if (req.nextTier === 2) {
    return {
      ...member,
      promoted: true,
      promotionTier: 2,
      maxHp: member.maxHp + 8,
      maxMp: member.maxMp + 5,
      atk: member.atk + 4,
      def: member.def + 3,
      agi: member.agi + 3,
    };
  }
  return {
    ...member,
    promoted: true,
    promotionTier: 3,
    maxHp: member.maxHp + 10,
    maxMp: member.maxMp + 6,
    atk: member.atk + 5,
    def: member.def + 4,
    agi: member.agi + 4,
  };
}
