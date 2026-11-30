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
    powerDescription: 'Army-wide +20% Atk/Def & +2 HP heal (+4 HP within 3 tiles; 2× on Resonant Sisters).',
    powerOffenseBonus: 20,
    powerDefenseBonus: 20,
    powerHealAmount: 40,
    powerHealRadius: 3,
    powerGlobalHealAmount: 20,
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
    powerDescription: 'Army-wide +25% Atk, +15% Def, +1 Air Move & +1 HP (+2 HP within 3 tiles).',
    powerOffenseBonus: 25,
    powerDefenseBonus: 15,
    powerHealAmount: 20,
    powerHealRadius: 3,
    powerGlobalHealAmount: 10,
    powerMoveBonusDomains: ['air'],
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
    powerDescription: 'Army-wide +20% Atk, +25% Def & +2 HP arcane ward (+3 HP within 3 tiles).',
    powerOffenseBonus: 20,
    powerDefenseBonus: 25,
    powerHealAmount: 30,
    powerHealRadius: 3,
    powerGlobalHealAmount: 20,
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
    powerDescription: 'Army-wide +30% Atk, +15% Def & +1 Land Move breakthrough surge!',
    powerOffenseBonus: 30,
    powerDefenseBonus: 15,
    powerHealAmount: 0,
    powerHealRadius: 0,
    powerMoveBonusDomains: ['land'],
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
    powerDescription: 'Grants all Ironhold units +25% Attack and +25% Defense this turn.',
    powerOffenseBonus: 25,
    powerDefenseBonus: 25,
    powerHealAmount: 0,
    powerHealRadius: 0,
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
    powerDescription: 'Tempest surge granting +30% Attack and +15% Defense to Ironhold forces.',
    powerOffenseBonus: 30,
    powerDefenseBonus: 15,
    powerHealAmount: 0,
    powerHealRadius: 0,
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
    powerDescription: 'Supercharges constructs & siege weapons (+25% Attack, +20% Defense).',
    powerOffenseBonus: 25,
    powerDefenseBonus: 20,
    powerHealAmount: 0,
    powerHealRadius: 0,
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
    powerDescription: 'Commands total obedience: +30% Attack and +25% Defense across his army.',
    powerOffenseBonus: 30,
    powerDefenseBonus: 25,
    powerHealAmount: 0,
    powerHealRadius: 0,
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
