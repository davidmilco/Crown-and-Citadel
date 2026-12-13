export type RealmId = 'solaria' | 'ironhold';

export type UnitDomain = 'land' | 'air' | 'naval';

export type MovementType =
  | 'foot'
  | 'foot_heavy'
  | 'horse'
  | 'wheel'
  | 'heavy'
  | 'air'
  | 'ship'
  | 'lander';

export type TerrainType =
  | 'plains'
  | 'woods'
  | 'mountain'
  | 'road'
  | 'bridge'
  | 'river'
  | 'sea'
  | 'shoal'
  | 'reef'
  | 'wall'
  | 'gate'
  | 'citadel'
  | 'village'
  | 'barracks'
  | 'aerie'
  | 'harbor'
  | 'war_shrine'
  | 'aegis_shrine'
  | 'sun_shrine'
  | 'waygate'
  | 'cursed_bog';

export type UnitTypeId =
  | 'swordsmen'
  | 'pikemen'
  | 'outriders'
  | 'war_wagon'
  | 'knights'
  | 'war_golem'
  | 'ballista'
  | 'trebuchet'
  | 'battle_mage'
  | 'sun_cleric'
  | 'pegasus_skiff'
  | 'gryphon_riders'
  | 'wind_drakes'
  | 'dragon'
  | 'longship'
  | 'war_galley'
  | 'galleon'
  | 'sea_serpent'
  | 'hero_paladin'
  | 'hero_warlord'
  | 'hero_gryphon'
  | 'hero_stormmage';

export type HeroId =
  | 'wren'
  | 'percy'
  | 'mona'
  | 'tilly'
  | 'garrick'
  | 'vespera'
  | 'kael'
  | 'malakor';

export interface Coord {
  x: number;
  y: number;
}

export interface Tile {
  x: number;
  y: number;
  terrain: TerrainType;
  owner?: RealmId;
  capturePoints?: number;
  gateHp?: number;
  /** Optional one-time Gold Supply Cache chest on this tile */
  supplyGold?: number;
  /** Optional portal pair link for Paired Waygates (Phase 8.5) */
  waygatePairId?: 'alpha' | 'beta';
}

export interface Unit {
  id: string;
  type: UnitTypeId;
  owner: RealmId;
  x: number;
  y: number;
  /** Internal HP from 1 to 100 (or up to 200 when carrying a Tandem Sister). Displayed HP is Math.ceil(hp / 10). */
  hp: number;
  acted: boolean;
  /** In-battle Veterancy earned on scoring a KO (+10% Atk / +10% Def for rest of battle) */
  veteran?: boolean;
  heroId?: HeroId;
  /** Sister currently riding tandem (e.g. Mona's Arcane Ride-Along: 200 HP, double strike/counter, aura overlap) */
  tandemPartnerHeroId?: HeroId;
  tandemPartnerUnitType?: UnitTypeId;
  /** Units currently carried inside a transport (War Wagon, Pegasus Skiff, Longship) */
  cargo?: Unit[];
  /** Phase 9.1 — Melee defenses taken this turn (Guard Exhaustion: 100% -> 50% -> 0% counter) */
  defendedCountThisTurn?: number;
}

export type SisterMasteryId =
  | 'mona_ride_along'
  | 'percy_gale_swoop'
  | 'wren_royal_aegis'
  | 'tilly_relentless_charge'
  | 'royal_citadel_blessing';

export type RelicId =
  | 'sunlit_pennant'
  | 'masonry_charter'
  | 'swift_spurs'
  | 'sappers_kit'
  | 'merchants_ledger'
  | 'healers_satchel'
  | 'vanguard_horn'
  | 'bastion_crest';

export interface PlayerState {
  realm: RealmId;
  name: string;
  isCpu: boolean;
  gold: number;
  heroId: HeroId;
  /** 0..100 Valor/Arcane Meter */
  valor: number;
  heroPowerActive: boolean;
  /** Whether a Breakthrough Hero Power (e.g. Tilly) has already granted its bonus action this turn */
  heroBreakthroughUsed?: boolean;
  /** Whether Tilly's Relentless Charge Mastery has already granted its once-per-turn KO refresh */
  relentlessChargeUsed?: boolean;
  /** Turns remaining before a fallen hero can be re-summoned at the Citadel */
  heroCooldown: number;
  /** Optional equipped Royal Armory Tactical Relic for this battle */
  activeRelicId?: RelicId;
  /** Permanent Sister Masteries unlocked via Secret Missions (active forward & retroactively) */
  unlockedMasteries?: SisterMasteryId[];
}

export type StartingGoldPreset = 'standard' | 'rich' | 'blitz';
export type WeatherType = 'clear' | 'rain' | 'stormy_seas' | 'alpine_gale';

export interface MatchModifiers {
  startingGold?: StartingGoldPreset;
  weather?: WeatherType;
  fogOfWar?: boolean;
}

export interface GameState {
  seed: number;
  rngState: number;
  turn: number;
  activeRealm: RealmId;
  turnOrder: RealmId[];
  width: number;
  height: number;
  /** Row-major grid: tiles[y][x] */
  tiles: Tile[][];
  units: Unit[];
  players: Record<RealmId, PlayerState>;
  winner: RealmId | null;
  winReason: string | null;
  nextUnitSeq: number;
  log: string[];
  /** Optional War Room skirmish modifiers (Starting Gold, Weather, Fair Fog of War) */
  modifiers?: MatchModifiers;
}

export type GameAction =
  | { type: 'MOVE_AND_WAIT'; unitId: string; to: Coord }
  | { type: 'MOVE_AND_ATTACK'; unitId: string; to: Coord; targetUnitId: string }
  | { type: 'MOVE_AND_ATTACK_GATE'; unitId: string; to: Coord; gateCoord: Coord }
  | { type: 'MOVE_AND_CAPTURE'; unitId: string; to: Coord }
  | { type: 'MOVE_AND_HEAL'; unitId: string; to: Coord; targetUnitId: string }
  | { type: 'LOAD_INTO_TRANSPORT'; unitId: string; transportId: string }
  | { type: 'MOUNT_TANDEM'; unitId: string; carrierId: string }
  | { type: 'DISMOUNT_TANDEM'; unitId: string; to: Coord; dismountTo: Coord }
  | {
      type: 'MOVE_AND_UNLOAD';
      unitId: string;
      to: Coord;
      cargoUnitId: string;
      unloadTo: Coord;
    }
  | { type: 'MERGE_UNITS'; unitId: string; targetUnitId: string }
  | { type: 'ACTIVATE_HERO_POWER' }
  | { type: 'RECRUIT'; barracksCoord: Coord; unitType: UnitTypeId }
  | { type: 'RESUMMON_HERO' }
  | { type: 'END_TURN' };

export type ActionEvent =
  | { type: 'move'; unitId: string; path: Coord[] }
  | {
      type: 'attack';
      attackerId: string;
      defenderId: string;
      damage: number;
      luck: number;
      attackerAura: boolean;
      defenderAura: boolean;
      critLabel?: string;
      tandemPartnerHeroId?: HeroId;
      tandemFollowUpDamage?: number;
    }
  | {
      type: 'counterattack';
      attackerId: string;
      defenderId: string;
      damage: number;
      luck: number;
      tandemPartnerHeroId?: HeroId;
      tandemFollowUpDamage?: number;
    }
  | { type: 'gate_attack'; attackerId: string; gateCoord: Coord; damage: number; remainingHp: number }
  | { type: 'gate_breached'; gateCoord: Coord }
  | { type: 'unit_destroyed'; unitId: string; coord: Coord }
  | { type: 'hero_retreated'; heroId: HeroId; realm: RealmId }
  | { type: 'capture_progress'; unitId: string; coord: Coord; remainingPoints: number }
  | { type: 'property_captured'; coord: Coord; newOwner: RealmId; terrain: TerrainType }
  | { type: 'supply_claimed'; realm: RealmId; coord: Coord; gold: number }
  | { type: 'unit_healed'; healerId: string; targetId: string; amount: number; coord: Coord }
  | { type: 'unit_loaded'; unitId: string; transportId: string; coord: Coord }
  | { type: 'unit_unloaded'; transportId: string; cargoUnitId: string; to: Coord }
  | {
      type: 'tandem_mounted';
      riderHeroId: HeroId;
      carrierId: string;
      coord: Coord;
      combinedHp: number;
    }
  | {
      type: 'tandem_dismounted';
      riderHeroId: HeroId;
      carrierId: string;
      dismountTo: Coord;
      splitHp: number;
    }
  | {
      type: 'unit_merged';
      moverId: string;
      targetId: string;
      coord: Coord;
      newHp: number;
      refundGold: number;
    }
  | {
      type: 'hero_power';
      heroId: HeroId;
      realm: RealmId;
      powerName: string;
      affectedUnitIds: string[];
      damagedEnemyIds?: string[];
    }
  | { type: 'hero_breakthrough'; unitId: string; heroId: HeroId; coord: Coord }
  | { type: 'relentless_charge'; unitId: string; heroId: HeroId; coord: Coord }
  | {
      type: 'gale_swoop';
      attackerId: string;
      secondaryDefenderId: string;
      damage: number;
      coord: Coord;
    }
  | { type: 'unit_promoted'; unitId: string; coord: Coord }
  | { type: 'recruit'; unitId: string; unitType: UnitTypeId; coord: Coord; cost: number }
  | { type: 'resummon_hero'; unitId: string; heroId: HeroId; coord: Coord }
  | { type: 'turn_start'; turn: number; realm: RealmId; income: number; healedUnitIds: string[] }
  | { type: 'victory'; winner: RealmId; reason: string };

export interface ActionResult {
  state: GameState;
  events: ActionEvent[];
}

export interface CombatPreview {
  attackerDamageMin: number;
  attackerDamageMax: number;
  attackerDamageExpected: number;
  counterDamageMin: number;
  counterDamageMax: number;
  counterDamageExpected: number;
  canCounter: boolean;
  attackerInAura: boolean;
  defenderInAura: boolean;
  critLabel?: string;
  critBonus?: number;
  attackerVeteran?: boolean;
  defenderVeteran?: boolean;
  galeSwoopActive?: boolean;
  galeSwoopSecondaryDamage?: number;
  royalAegisActive?: boolean;
  /** Phase 9.1 — Terrain defense stars stripped by flanking/surrounding allies */
  surroundShredStars?: number;
  /** Phase 9.1 — Defender's counterattack strength % after Guard Exhaustion (100 | 50 | 0) */
  guardExhaustionPct?: number;
  /** Phase 9.1 — True when defender is suffering Broken Morale (-25% Def) under Pursuit */
  brokenMoraleActive?: boolean;
}
