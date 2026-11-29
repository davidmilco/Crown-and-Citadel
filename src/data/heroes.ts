import type { HeroId, RealmId, UnitTypeId } from '@/engine/types';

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
    powerDescription: 'Heals allies within 3 tiles (+3 HP) and grants +15% Attack this turn.',
    powerOffenseBonus: 15,
    powerDefenseBonus: 15,
    powerHealAmount: 30,
    powerHealRadius: 3,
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
    powerDescription: 'Heals nearby forces (+2 HP) and grants +25% Attack across the realm.',
    powerOffenseBonus: 25,
    powerDefenseBonus: 10,
    powerHealAmount: 20,
    powerHealRadius: 3,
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
    powerDescription: 'Grants +20% Attack, +20% Defense, and +2 HP arcane ward within 3 tiles.',
    powerOffenseBonus: 20,
    powerDefenseBonus: 20,
    powerHealAmount: 20,
    powerHealRadius: 3,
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
    powerDescription: 'Unleashes a +30% Attack and +15% Defense breakthrough surge across all forces.',
    powerOffenseBonus: 30,
    powerDefenseBonus: 15,
    powerHealAmount: 0,
    powerHealRadius: 0,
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
