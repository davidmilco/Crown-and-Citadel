import { HERO_DEFS } from '@/data/heroes';
import { createBorderKeepState } from '@/data/maps/borderKeep';
import {
  createCrownArenaState,
  createHorizonStraitsState,
  createOathkeepersBastionState,
  createSunlitArchiveState,
  createThunderHighwayState,
} from '@/data/maps/epilogueMaps';
import {
  createBorderWatchState,
  createBrokenSiegeState,
  createGarricksDefectionState,
  createMarchOfTyrantState,
  createPrisonerExchangeState,
  createReliefHarborState,
  createSaboteurBridgeState,
  createSkiesSolariaState,
  createSolariasGatesState,
  createTideOfIronState,
} from '@/data/maps/bulwarkMaps';
import { createIronValleyState } from '@/data/maps/ironValley';
import { createShatteredArchipelagoState } from '@/data/maps/shatteredArchipelago';
import { createSolariasDawnState } from '@/data/maps/solariasDawn';
import { createSunspirePassState } from '@/data/maps/sunspirePass';
import {
  createBeaconSpireState,
  createGlacierBasinState,
  createHighWatchRuinState,
  createRiverWallDockyardState,
} from '@/data/maps/secretMaps';
import { createTimberKeepTrailState } from '@/data/maps/timberKeepTrail';
import { createTwinCitadelsState } from '@/data/maps/twinCitadels';
import {
  createArcaneCrucibleState,
  createAshenWallState,
  createCinderCoastState,
  createFallOfArmadaState,
  createGarricksHonorState,
  createGolemFoundryState,
  createObsidianKeepState,
  createSkyspireBastionState,
  createTwinTideStraitState,
} from '@/data/maps/vanguardMaps';
import type { GameState, HeroId, RealmId } from '@/engine/types';

export type MapId =
  // Shared Act I (5)
  | 'border_keep'
  | 'sunspire_pass'
  | 'twin_citadels'
  | 'iron_valley'
  | 'solarias_dawn'
  | 'timber_keep_trail'
  // Branch A — Vanguard (10)
  | 'cinder_coast'
  | 'shattered_archipelago'
  | 'golem_foundry'
  | 'twin_tide_strait'
  | 'fall_of_armada'
  | 'ashen_wall'
  | 'garricks_honor'
  | 'skyspire_bastion'
  | 'arcane_crucible'
  | 'obsidian_keep'
  // Branch B — Bulwark (10)
  | 'border_watch'
  | 'relief_harbor'
  | 'saboteur_bridge'
  | 'skies_solaria'
  | 'prisoner_exchange'
  | 'garricks_defection'
  | 'tide_of_iron'
  | 'broken_siege'
  | 'march_of_tyrant'
  | 'solarias_gates'
  // Secret Theater Maps (Acts II & III)
  | 'beacon_spire'
  | 'high_watch_ruin'
  | 'glacier_basin'
  | 'river_wall_dockyard'
  // Epilogue Bespoke Battlefields (Phase 8.4)
  | 'oathkeepers_bastion'
  | 'horizon_straits'
  | 'sunlit_archive'
  | 'thunder_highway'
  | 'crown_arena';

export interface MapEntry {
  id: MapId;
  name: string;
  sizeLabel: string;
  tags: string[];
  defaultHero: HeroId;
  defaultEnemyHero: HeroId;
  description: string;
  create: (
    seed?: number,
    cpuOpponent?: boolean,
    solariaHeroId?: HeroId,
    ironholdHeroId?: HeroId
  ) => GameState;
}

function applyRealmHero(state: GameState, realm: RealmId, heroId?: HeroId): GameState {
  if (!heroId || state.players[realm].heroId === heroId) return state;
  const heroDef = HERO_DEFS[heroId];
  state.players[realm].heroId = heroId;
  const heroUnit = state.units.find((u) => u.owner === realm && u.heroId !== undefined);
  if (heroUnit) {
    heroUnit.heroId = heroId;
    heroUnit.type = heroDef.unitType;
  }
  return state;
}

function withHeroes(state: GameState, solHero?: HeroId, irnHero?: HeroId): GameState {
  applyRealmHero(state, 'solaria', solHero);
  applyRealmHero(state, 'ironhold', irnHero);
  return state;
}

export const MAP_REGISTRY: Record<MapId, MapEntry> = {
  // --- SHARED ACT I ---
  border_keep: {
    id: 'border_keep',
    name: 'Border Keep',
    sizeLabel: '14×10',
    tags: ['Land', 'Castle Gate'],
    defaultHero: 'wren',
    defaultEnemyHero: 'garrick',
    description: 'Compact castle skirmish across two bridges and an Ironhold gatehouse.',
    create: (seed, cpu = true, sol, irn) => withHeroes(createBorderKeepState(seed, cpu), sol, irn),
  },
  sunspire_pass: {
    id: 'sunspire_pass',
    name: 'Sunspire Pass',
    sizeLabel: '18×12',
    tags: ['Land + Air', 'Siege'],
    defaultHero: 'percy',
    defaultEnemyHero: 'garrick',
    description: 'Mountain chokepoints with twin Castle Gates, Trebuchets, and Aeries.',
    create: (seed, cpu = true, sol, irn) => withHeroes(createSunspirePassState(seed, cpu), sol, irn),
  },
  twin_citadels: {
    id: 'twin_citadels',
    name: 'Twin Citadels',
    sizeLabel: '16×12',
    tags: ['Land', 'Symmetrical'],
    defaultHero: 'mona',
    defaultEnemyHero: 'kael',
    description: 'Mirror-balanced War Room arena with forward neutral Barracks.',
    create: (seed, cpu = true, sol, irn) => withHeroes(createTwinCitadelsState(seed, cpu), sol, irn),
  },
  iron_valley: {
    id: 'iron_valley',
    name: 'Iron Valley',
    sizeLabel: '26×18',
    tags: ['Land', 'Large Map'],
    defaultHero: 'tilly',
    defaultEnemyHero: 'garrick',
    description: 'Sprawling twin-river crossroads with 4 bridges, forward barracks, and gates.',
    create: (seed, cpu = true, sol, irn) => withHeroes(createIronValleyState(seed, cpu), sol, irn),
  },
  solarias_dawn: {
    id: 'solarias_dawn',
    name: "Solaria's Dawn",
    sizeLabel: '20×14',
    tags: ['Land + Air', 'Act I Climax'],
    defaultHero: 'wren',
    defaultEnemyHero: 'garrick',
    description: 'Liberate the ancient walled Solarian capital across twin bridges and gates.',
    create: (seed, cpu = true, sol, irn) => withHeroes(createSolariasDawnState(seed, cpu), sol, irn),
  },
  timber_keep_trail: {
    id: 'timber_keep_trail',
    name: 'The Timber-Keep Trail',
    sizeLabel: '18×12',
    tags: ['Act I Secret', 'River & Woods', 'Tandem Mastery'],
    defaultHero: 'mona',
    defaultEnemyHero: 'garrick',
    description: 'Hidden eastern river-bend keep where Mona masters Arcane Ride-Along with a partner Sister.',
    create: (seed, cpu = true, sol, irn) =>
      createTimberKeepTrailState(seed, cpu, sol ?? 'mona', irn ?? 'garrick'),
  },

  // --- BRANCH A: VANGUARD ---
  cinder_coast: {
    id: 'cinder_coast',
    name: 'Cinder Coast',
    sizeLabel: '22×14',
    tags: ['Diagonal SW→NE', 'Land + Sea'],
    defaultHero: 'tilly',
    defaultEnemyHero: 'vespera',
    description: 'Asymmetric Southwest beachhead landing pushing Northeast toward Vespera’s cliffside keep.',
    create: createCinderCoastState,
  },
  shattered_archipelago: {
    id: 'shattered_archipelago',
    name: 'Shattered Archipelago',
    sizeLabel: '24×18',
    tags: ['Land + Air + Sea'],
    defaultHero: 'percy',
    defaultEnemyHero: 'vespera',
    description: 'Island-hopping siege with Aeries, Harbors, Dragons, Longships, and Galleons.',
    create: (seed, cpu = true, sol, irn) =>
      withHeroes(createShatteredArchipelagoState(seed, cpu, sol ?? 'percy'), sol ?? 'percy', irn ?? 'vespera'),
  },
  golem_foundry: {
    id: 'golem_foundry',
    name: 'The Golem Foundry',
    sizeLabel: '20×16',
    tags: ['Land + Siege'],
    defaultHero: 'mona',
    defaultEnemyHero: 'kael',
    description: 'Triple-gate construct foundry guarded by Kael’s War Golems.',
    create: createGolemFoundryState,
  },
  twin_tide_strait: {
    id: 'twin_tide_strait',
    name: 'Twin-Tide Strait',
    sizeLabel: '22×16',
    tags: ['Air + Sea + Land'],
    defaultHero: 'wren',
    defaultEnemyHero: 'vespera',
    description: 'Double-channel naval chokepoint with central Aerie and Harbor islands.',
    create: createTwinTideStraitState,
  },
  fall_of_armada: {
    id: 'fall_of_armada',
    name: 'Fall of the Armada',
    sizeLabel: '24×18',
    tags: ['Full Combined Arms'],
    defaultHero: 'percy',
    defaultEnemyHero: 'vespera',
    description: 'Act II-A Climax: full armada & air-wing assault on Vespera’s fortified coast.',
    create: createFallOfArmadaState,
  },
  ashen_wall: {
    id: 'ashen_wall',
    name: 'The Ashen Wall',
    sizeLabel: '28×10',
    tags: ['Panoramic', 'Double Siege'],
    defaultHero: 'tilly',
    defaultEnemyHero: 'garrick',
    description: 'Ultra-wide siege gauntlet punching through two staggered asymmetric Ironhold walls.',
    create: createAshenWallState,
  },
  garricks_honor: {
    id: 'garricks_honor',
    name: "Garrick's Honor",
    sizeLabel: '22×14',
    tags: ['Diagonal NW→SE', 'Land + Air'],
    defaultHero: 'wren',
    defaultEnemyHero: 'garrick',
    description: 'Diagonal highland descent across a curving river valley toward Garrick’s fortress.',
    create: createGarricksHonorState,
  },
  skyspire_bastion: {
    id: 'skyspire_bastion',
    name: 'Sky-Spire Bastion',
    sizeLabel: '14×22',
    tags: ['Vertical Ascent', 'Air + Land'],
    defaultHero: 'percy',
    defaultEnemyHero: 'vespera',
    description: 'South-to-North alpine mountain climb up switchback passes to storm Vespera’s summit.',
    create: createSkyspireBastionState,
  },
  arcane_crucible: {
    id: 'arcane_crucible',
    name: 'The Arcane Crucible',
    sizeLabel: '22×16',
    tags: ['Land + Air + Siege'],
    defaultHero: 'mona',
    defaultEnemyHero: 'kael',
    description: 'Kael’s inner War Golem forge fortified by four Castle Gates.',
    create: createArcaneCrucibleState,
  },
  obsidian_keep: {
    id: 'obsidian_keep',
    name: 'Obsidian Keep',
    sizeLabel: '28×20',
    tags: ['Vanguard Finale'],
    defaultHero: 'wren',
    defaultEnemyHero: 'malakor',
    description: 'Grand Vanguard Finale: storm High Regent Malakor’s multi-front fortress!',
    create: createObsidianKeepState,
  },

  // --- BRANCH B: BULWARK ---
  border_watch: {
    id: 'border_watch',
    name: 'The Border Watch',
    sizeLabel: '20×14',
    tags: ['Two-Front Siege', 'Defense'],
    defaultHero: 'wren',
    defaultEnemyHero: 'garrick',
    description: 'Hold Solaria’s Southwest L-Fortress against asymmetric North & East assaults.',
    create: createBorderWatchState,
  },
  relief_harbor: {
    id: 'relief_harbor',
    name: 'Relief of Harbor Town',
    sizeLabel: '20×14',
    tags: ['Land + Sea'],
    defaultHero: 'tilly',
    defaultEnemyHero: 'vespera',
    description: 'Break Vespera’s blockade to keep Solaria’s coastal ports supplied.',
    create: createReliefHarborState,
  },
  saboteur_bridge: {
    id: 'saboteur_bridge',
    name: "The Saboteur's Bridge",
    sizeLabel: '26×10',
    tags: ['Panoramic', 'Land + Magic'],
    defaultHero: 'mona',
    defaultEnemyHero: 'kael',
    description: 'Ultra-wide river valley pursuit to catch Artificer Kael across twin rivers.',
    create: createSaboteurBridgeState,
  },
  skies_solaria: {
    id: 'skies_solaria',
    name: 'Skies Over Solaria',
    sizeLabel: '22×16',
    tags: ['Air Defense'],
    defaultHero: 'percy',
    defaultEnemyHero: 'vespera',
    description: 'Defend the heartland Aeries from Vespera’s Dragon wing.',
    create: createSkiesSolariaState,
  },
  prisoner_exchange: {
    id: 'prisoner_exchange',
    name: 'The Prisoner Exchange',
    sizeLabel: '22×16',
    tags: ['Land + Air'],
    defaultHero: 'wren',
    defaultEnemyHero: 'garrick',
    description: 'Act II-B Climax: decisive honorable battle across four river crossings.',
    create: createPrisonerExchangeState,
  },
  garricks_defection: {
    id: 'garricks_defection',
    name: "Garrick's Defection",
    sizeLabel: '20×16',
    tags: ['Land + Siege'],
    defaultHero: 'mona',
    defaultEnemyHero: 'kael',
    description: 'Garrick’s veterans join Solaria to halt Kael’s scorched-earth War Golems.',
    create: createGarricksDefectionState,
  },
  tide_of_iron: {
    id: 'tide_of_iron',
    name: 'Tide of Iron',
    sizeLabel: '24×16',
    tags: ['Coastal Defense'],
    defaultHero: 'tilly',
    defaultEnemyHero: 'vespera',
    description: 'Hold Solaria’s coastal sea-wall against Vespera’s desperate full armada.',
    create: createTideOfIronState,
  },
  broken_siege: {
    id: 'broken_siege',
    name: 'The Broken Siege',
    sizeLabel: '22×16',
    tags: ['Air + Siege'],
    defaultHero: 'percy',
    defaultEnemyHero: 'kael',
    description: 'Counter-strike Kael’s forward Trebuchet camp before it shells the capital.',
    create: createBrokenSiegeState,
  },
  march_of_tyrant: {
    id: 'march_of_tyrant',
    name: 'March of the Tyrant',
    sizeLabel: '24×18',
    tags: ['Grand Defense'],
    defaultHero: 'wren',
    defaultEnemyHero: 'malakor',
    description: 'Malakor crosses the frontier river with his Royal Guard — hold the outer ring!',
    create: createMarchOfTyrantState,
  },
  solarias_gates: {
    id: 'solarias_gates',
    name: "Solaria's Gates",
    sizeLabel: '26×18',
    tags: ['Bulwark Finale'],
    defaultHero: 'wren',
    defaultEnemyHero: 'malakor',
    description: 'Grand Bulwark Finale: shatter Malakor’s Grand Invasion at Solaria’s Gates!',
    create: createSolariasGatesState,
  },
  beacon_spire: {
    id: 'beacon_spire',
    name: 'The Beacon Spire',
    sizeLabel: '18×12',
    tags: ['Act II-A Secret', 'Gale Swoop'],
    defaultHero: 'percy',
    defaultEnemyHero: 'vespera',
    description:
      'Storm the lighthouse island causeway and unleash Percy’s Gale Swoop through lined-up columns.',
    create: createBeaconSpireState,
  },
  high_watch_ruin: {
    id: 'high_watch_ruin',
    name: 'The High Watch Ruin',
    sizeLabel: '12×18',
    tags: ['Act II-B Secret', 'Vertical Pass', 'Royal Aegis'],
    defaultHero: 'wren',
    defaultEnemyHero: 'kael',
    description:
      'Hold the cliffside watchtower pass with Wren’s Royal Aegis (-20% dmg & +2 HP/turn on adjacent allies).',
    create: createHighWatchRuinState,
  },
  glacier_basin: {
    id: 'glacier_basin',
    name: 'The Glacier Basin',
    sizeLabel: '18×12',
    tags: ['Act III-A Secret', 'Relentless Charge'],
    defaultHero: 'tilly',
    defaultEnemyHero: 'malakor',
    description:
      'Sweep across the frozen alpine basin using Tilly’s Relentless Charge to chain KOs in a single turn.',
    create: createGlacierBasinState,
  },
  river_wall_dockyard: {
    id: 'river_wall_dockyard',
    name: 'The River-Bend Hamlet',
    sizeLabel: '18×12',
    tags: ['Act III-B Secret', 'Citadel Blessing'],
    defaultHero: 'wren',
    defaultEnemyHero: 'malakor',
    description:
      'Defend the sunlit upper-river hamlet & pine-woods crossing powered by the Royal Citadel Blessing (+15 Valor & +10% Pair Bonds).',
    create: createRiverWallDockyardState,
  },
  // --- EPILOGUE BESPOKE BATTLEFIELDS (Phase 8.4) ---
  oathkeepers_bastion: {
    id: 'oathkeepers_bastion',
    name: 'Oathkeeper’s Bastion',
    sizeLabel: '16×10',
    tags: ['Epilogue', 'Castle Gate', 'Land'],
    defaultHero: 'wren',
    defaultEnemyHero: 'garrick',
    description:
      'Twin-gate border fortress behind a river moat with a central Aegis Shrine.',
    create: (seed, cpu = true, sol, irn) =>
      withHeroes(createOathkeepersBastionState(seed, cpu), sol, irn),
  },
  horizon_straits: {
    id: 'horizon_straits',
    name: 'Horizon Straits',
    sizeLabel: '20×12',
    tags: ['Epilogue', 'Naval', 'Air'],
    defaultHero: 'percy',
    defaultEnemyHero: 'vespera',
    description:
      'Open-sky archipelago with dual harbors, Aerie peaks, and central island supply relays.',
    create: (seed, cpu = true, sol, irn) =>
      withHeroes(createHorizonStraitsState(seed, cpu), sol, irn),
  },
  sunlit_archive: {
    id: 'sunlit_archive',
    name: 'Sunlit Archive',
    sizeLabel: '18×12',
    tags: ['Epilogue', 'Shrines', 'Land'],
    defaultHero: 'mona',
    defaultEnemyHero: 'kael',
    description:
      'Arcane valley with War, Aegis, and Sun Shrines guarding Kael’s forge courtyard.',
    create: (seed, cpu = true, sol, irn) =>
      withHeroes(createSunlitArchiveState(seed, cpu), sol, irn),
  },
  thunder_highway: {
    id: 'thunder_highway',
    name: 'Thunder Highway',
    sizeLabel: '18×12',
    tags: ['Epilogue', 'Cavalry', 'Land'],
    defaultHero: 'tilly',
    defaultEnemyHero: 'garrick',
    description:
      'Wide twin-lane cavalry highway flanked by wooded ridges and four river crossings.',
    create: (seed, cpu = true, sol, irn) =>
      withHeroes(createThunderHighwayState(seed, cpu), sol, irn),
  },
  crown_arena: {
    id: 'crown_arena',
    name: 'Crown Arena',
    sizeLabel: '20×14',
    tags: ['Epilogue', '4-Sister Finale', 'Combined Arms'],
    defaultHero: 'wren',
    defaultEnemyHero: 'malakor',
    description:
      'Grand Solaria tournament amphitheater featuring all four Sisters together against Malakor.',
    create: (seed, cpu = true, sol, irn) =>
      withHeroes(createCrownArenaState(seed, cpu), sol, irn),
  },
};

export const MAP_LIST: MapEntry[] = Object.values(MAP_REGISTRY);
