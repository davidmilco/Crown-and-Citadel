import type { HeroId, RealmId, UnitDomain, UnitTypeId } from '@/engine/types';

export interface HeroDef {
  id: HeroId;
  name: string;
  title: string;
  realm: RealmId;
  unitType: UnitTypeId;
  auraRadius: number;
  /** Offense bonus % for allied units inside Command Aura */
  auraOffenseBonus: number;
  /** Defense bonus % for allied units inside Command Aura */
  auraDefenseBonus: number;
  powerName: string;
  powerCost: number;
  powerDescription: string;
  /** Bonus offense % while Hero Power is active this turn */
  powerOffenseBonus: number;
  /** Bonus defense % while Hero Power is active this turn */
  powerDefenseBonus: number;
  /** Internal HP healed to allied units within powerHealRadius on activation */
  powerHealAmount: number;
  powerHealRadius: number;
  /** Optional smaller army-wide internal HP heal for allies outside powerHealRadius */
  powerGlobalHealAmount?: number;
  /** Optional +1 Move domains while Hero Power is active this turn */
  powerMoveBonusDomains?: UnitDomain[];
  /** Optional extra Defense % for allies inside this Hero's Command Aura while power is active */
  powerAuraDefenseBonus?: number;
  /** Optional non-lethal AoE damage (internal HP, leaves targets at >=10 HP) dealt to enemies in radius */
  powerAoEDamage?: number;
  powerAoERadius?: number;
  /** Optional extra AoE damage against Air or indirect units (e.g. Percy Gale Gust) */
  powerAoEBonusVsAirOrRanged?: number;
  /** Optional Galeforce-style Breakthrough: refreshes Lead Hero once on KO or Gate breach */
  powerBreakthrough?: boolean;
  /** Optional extra % damage vs Castle Gates while Hero Power is active */
  powerGateDamageBonus?: number;
  /** Optional life-drain: heals Lead Hero +10 HP per enemy hit by powerAoEDamage */
  powerDrainHeal?: boolean;
  /** Optional construct/siege repair (e.g. Kael Overclock Forge) */
  powerRepairSiegeAmount?: number;
  resummonCost: number;
  resummonCooldown: number;
}

/**
 * The Four Sisters (Wren, Percy, Mona, Tilly) share strict gameplay parity:
 * - Identical 100 Valor power cost
 * - Identical +30% total Command Aura stat budget
 * - Equally impactful signature Hero Powers across distinct combined-arms pillars
 */
export const HERO_DEFS: Record<HeroId, HeroDef> = {
  wren: {
    id: 'wren',
    name: 'Wren',
    title: 'Shield of the Rebellion',
    realm: 'solaria',
    unitType: 'hero_paladin',
    auraRadius: 2,
    auraOffenseBonus: 15,
    auraDefenseBonus: 15,
    powerName: 'Aegis Rally',
    powerCost: 100,
    powerDescription: 'Army +20% Atk/Def, +2 HP (+4 HP in 3t) & +25% Aegis Shield Def in aura through enemy turn!',
    powerOffenseBonus: 20,
    powerDefenseBonus: 20,
    powerHealAmount: 40,
    powerHealRadius: 3,
    powerGlobalHealAmount: 20,
    powerAuraDefenseBonus: 25,
    resummonCost: 4000,
    resummonCooldown: 2,
  },
  percy: {
    id: 'percy',
    name: 'Percy',
    title: 'Sky-Captain',
    realm: 'solaria',
    unitType: 'hero_gryphon',
    auraRadius: 2,
    auraOffenseBonus: 20,
    auraDefenseBonus: 10,
    powerName: 'Gale Dive',
    powerCost: 100,
    powerDescription: 'Army +25% Atk, +15% Def, +1 Air Move & Tailwind Gust (2 HP AoE within 3t; 3 HP vs Air/Siege)!',
    powerOffenseBonus: 25,
    powerDefenseBonus: 15,
    powerHealAmount: 20,
    powerHealRadius: 3,
    powerGlobalHealAmount: 10,
    powerMoveBonusDomains: ['air'],
    powerAoEDamage: 20,
    powerAoERadius: 3,
    powerAoEBonusVsAirOrRanged: 10,
    resummonCost: 4000,
    resummonCooldown: 2,
  },
  mona: {
    id: 'mona',
    name: 'Mona',
    title: 'Arcane Tactician',
    realm: 'solaria',
    unitType: 'hero_stormmage',
    auraRadius: 2,
    auraOffenseBonus: 20,
    auraDefenseBonus: 10,
    powerName: 'Starfall Ward',
    powerCost: 100,
    powerDescription: 'Army +20% Atk, +25% Def, +2 HP ward & Solar Starfall (2 HP arcane AoE to enemies within 3t)!',
    powerOffenseBonus: 20,
    powerDefenseBonus: 25,
    powerHealAmount: 30,
    powerHealRadius: 3,
    powerGlobalHealAmount: 20,
    powerAoEDamage: 20,
    powerAoERadius: 3,
    resummonCost: 4000,
    resummonCooldown: 2,
  },
  tilly: {
    id: 'tilly',
    name: 'Tilly',
    title: 'Vanguard Breaker',
    realm: 'solaria',
    unitType: 'hero_paladin',
    auraRadius: 2,
    auraOffenseBonus: 20,
    auraDefenseBonus: 10,
    powerName: 'Twin Thunder',
    powerCost: 100,
    powerDescription: 'Army +30% Atk, +15% Def, +1 Land Move, +35% Gate Dmg & Breakthrough (act again on KO/Breach)!',
    powerOffenseBonus: 30,
    powerDefenseBonus: 15,
    powerHealAmount: 0,
    powerHealRadius: 0,
    powerMoveBonusDomains: ['land'],
    powerBreakthrough: true,
    powerGateDamageBonus: 35,
    resummonCost: 4000,
    resummonCooldown: 2,
  },
  garrick: {
    id: 'garrick',
    name: 'Warden Garrick',
    title: 'Ironhold Veteran',
    realm: 'ironhold',
    unitType: 'hero_warlord',
    auraRadius: 2,
    auraOffenseBonus: 15,
    auraDefenseBonus: 10,
    powerName: 'Iron Fortress',
    powerCost: 100,
    powerDescription: 'Army +25% Atk (active turn), +15% Def & +15% Iron Bulwark Def inside Garrick’s aura!',
    powerOffenseBonus: 25,
    powerDefenseBonus: 15,
    powerHealAmount: 0,
    powerHealRadius: 0,
    powerAuraDefenseBonus: 15,
    resummonCost: 4000,
    resummonCooldown: 2,
  },
  vespera: {
    id: 'vespera',
    name: 'Admiral Vespera',
    title: 'Storm Archmage',
    realm: 'ironhold',
    unitType: 'hero_stormmage',
    auraRadius: 2,
    auraOffenseBonus: 18,
    auraDefenseBonus: 10,
    powerName: 'Maelstrom',
    powerCost: 100,
    powerDescription: 'Army +30% Atk, +15% Def, +1 Air/Naval Move & Tempest Strike (2 HP AoE within 3t)!',
    powerOffenseBonus: 30,
    powerDefenseBonus: 15,
    powerHealAmount: 0,
    powerHealRadius: 0,
    powerMoveBonusDomains: ['air', 'naval'],
    powerAoEDamage: 20,
    powerAoERadius: 3,
    resummonCost: 4000,
    resummonCooldown: 2,
  },
  kael: {
    id: 'kael',
    name: 'Artificer Kael',
    title: 'Master of the Forge',
    realm: 'ironhold',
    unitType: 'hero_warlord',
    auraRadius: 2,
    auraOffenseBonus: 18,
    auraDefenseBonus: 12,
    powerName: 'Overclock Forge',
    powerCost: 100,
    powerDescription: 'Army +25% Atk, +20% Def, +40% Gate Dmg & repairs War Golems/Siege +2 HP!',
    powerOffenseBonus: 25,
    powerDefenseBonus: 20,
    powerHealAmount: 0,
    powerHealRadius: 0,
    powerGateDamageBonus: 40,
    powerRepairSiegeAmount: 20,
    resummonCost: 4000,
    resummonCooldown: 2,
  },
  malakor: {
    id: 'malakor',
    name: 'High Regent Malakor',
    title: 'Despot of the Iron Crown',
    realm: 'ironhold',
    unitType: 'hero_warlord',
    auraRadius: 3,
    auraOffenseBonus: 20,
    auraDefenseBonus: 15,
    powerName: 'Iron Decree',
    powerCost: 100,
    powerDescription: 'Army +30% Atk, +25% Def & Obsidian Drain (1.5 HP AoE within 3t, healing Malakor)!',
    powerOffenseBonus: 30,
    powerDefenseBonus: 25,
    powerHealAmount: 0,
    powerHealRadius: 0,
    powerAoEDamage: 15,
    powerAoERadius: 3,
    powerDrainHeal: true,
    resummonCost: 5000,
    resummonCooldown: 2,
  },
};

export const SOLARIA_HEROES: HeroId[] = ['wren', 'percy', 'mona', 'tilly'];
export const IRONHOLD_HEROES: HeroId[] = ['garrick', 'vespera', 'kael', 'malakor'];

export interface SisterBondDef {
  id: string;
  name: string;
  offenseBonus: number;
  defenseBonus: number;
  moveBonus: number;
  turnHeal: number;
  summary: string;
}

export const SISTER_BOND_DEFS: Record<string, SisterBondDef> = {
  'percy+wren': {
    id: 'percy+wren',
    name: 'Sky-Shield Phalanx',
    offenseBonus: 15,
    defenseBonus: 15,
    moveBonus: 0,
    turnHeal: 0,
    summary: '+15% Atk & +15% Def in overlapping aura',
  },
  'mona+wren': {
    id: 'mona+wren',
    name: 'Sunlit Bastion',
    offenseBonus: 10,
    defenseBonus: 15,
    moveBonus: 0,
    turnHeal: 15,
    summary: '+10% Atk, +15% Def & +15 HP free turn-start heal in overlap',
  },
  'tilly+wren': {
    id: 'tilly+wren',
    name: 'Royal Vanguard',
    offenseBonus: 20,
    defenseBonus: 10,
    moveBonus: 0,
    turnHeal: 0,
    summary: '+20% Atk & +10% Def in overlapping aura',
  },
  'mona+percy': {
    id: 'mona+percy',
    name: 'Tempest Arcana',
    offenseBonus: 20,
    defenseBonus: 10,
    moveBonus: 0,
    turnHeal: 0,
    summary: '+20% Atk & +10% Def in overlapping aura',
  },
  'percy+tilly': {
    id: 'percy+tilly',
    name: 'Gale Charge',
    offenseBonus: 15,
    defenseBonus: 5,
    moveBonus: 1,
    turnHeal: 0,
    summary: '+15% Atk, +5% Def & +1 Move when starting in overlap',
  },
  'mona+tilly': {
    id: 'mona+tilly',
    name: 'Storm-Lance',
    offenseBonus: 25,
    defenseBonus: 5,
    moveBonus: 0,
    turnHeal: 0,
    summary: '+25% Atk & +5% Def in overlapping aura',
  },
};

export const CROWN_OF_FOUR_BOND: SisterBondDef = {
  id: 'crown_of_four',
  name: 'Crown of Four',
  offenseBonus: 25,
  defenseBonus: 25,
  moveBonus: 1,
  turnHeal: 15,
  summary: 'Mega-Aura (3–4 Sisters): +25% Atk, +25% Def, +1 Move & +15 HP heal!',
};

export function getSisterBondDef(heroIds: HeroId[]): SisterBondDef | null {
  const unique = Array.from(new Set(heroIds)).sort();
  if (unique.length >= 3) return CROWN_OF_FOUR_BOND;
  if (unique.length === 2) {
    return SISTER_BOND_DEFS[`${unique[0]}+${unique[1]}`] ?? {
      id: `${unique[0]}+${unique[1]}`,
      name: 'Twin Aura Synergy',
      offenseBonus: 15,
      defenseBonus: 15,
      moveBonus: 0,
      turnHeal: 0,
      summary: '+15% Atk & +15% Def in overlapping aura',
    };
  }
  return null;
}
