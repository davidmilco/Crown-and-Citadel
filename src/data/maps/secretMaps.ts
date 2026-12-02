import { HERO_DEFS } from '@/data/heroes';
import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import type { GameState, HeroId, RealmId, TerrainType, Tile, Unit } from '@/engine/types';

const LEGEND: Record<string, { terrain: TerrainType; owner?: RealmId }> = {
  '.': { terrain: 'plains' },
  'f': { terrain: 'woods' },
  'm': { terrain: 'mountain' },
  '=': { terrain: 'road' },
  '~': { terrain: 'river' },
  'W': { terrain: 'sea' },
  'R': { terrain: 'reef' },
  'H': { terrain: 'shoal' },
  'B': { terrain: 'bridge' },
  '#': { terrain: 'wall' },
  'G': { terrain: 'gate', owner: 'ironhold' },
  'v': { terrain: 'village' },
  'b': { terrain: 'barracks' },
  'a': { terrain: 'aerie' },
  'p': { terrain: 'harbor' },
  'S': { terrain: 'citadel', owner: 'solaria' },
  's': { terrain: 'barracks', owner: 'solaria' },
  'A': { terrain: 'aerie', owner: 'solaria' },
  'P': { terrain: 'harbor', owner: 'solaria' },
  '1': { terrain: 'village', owner: 'solaria' },
  'I': { terrain: 'citadel', owner: 'ironhold' },
  'i': { terrain: 'barracks', owner: 'ironhold' },
  'Q': { terrain: 'aerie', owner: 'ironhold' },
  'K': { terrain: 'harbor', owner: 'ironhold' },
  '2': { terrain: 'village', owner: 'ironhold' },
  'w': { terrain: 'war_shrine' },
  'e': { terrain: 'aegis_shrine' },
  'u': { terrain: 'sun_shrine' },
};

function buildSecretMap(
  rows: string[],
  units: Unit[],
  seed: number,
  cpuOpponent: boolean,
  solariaHero: HeroId,
  ironholdHero: HeroId,
  solariaGold = 4000,
  ironholdGold = 3500,
  supplyCoord?: { x: number; y: number; gold: number }
): GameState {
  const height = rows.length;
  const width = rows[0].length;
  const tiles: Tile[][] = rows.map((row, y) =>
    row.split('').map((ch, x) => {
      const entry = LEGEND[ch] ?? { terrain: 'plains' as TerrainType };
      const tile: Tile = {
        x,
        y,
        terrain: entry.terrain,
        owner: entry.owner,
      };
      if (
        entry.terrain === 'citadel' ||
        entry.terrain === 'village' ||
        entry.terrain === 'barracks' ||
        entry.terrain === 'aerie' ||
        entry.terrain === 'harbor' ||
        entry.terrain === 'war_shrine' ||
        entry.terrain === 'aegis_shrine' ||
        entry.terrain === 'sun_shrine'
      ) {
        tile.capturePoints = MAX_CAPTURE_POINTS;
      }
      if (entry.terrain === 'gate') {
        tile.gateHp = MAX_GATE_HP;
      }
      return tile;
    })
  );

  if (supplyCoord) {
    tiles[supplyCoord.y][supplyCoord.x].supplyGold = supplyCoord.gold;
  }

  return {
    seed,
    rngState: seed,
    turn: 1,
    activeRealm: 'solaria',
    turnOrder: ['solaria', 'ironhold'],
    width,
    height,
    tiles,
    units,
    players: {
      solaria: {
        realm: 'solaria',
        name: 'Kingdom of Solaria',
        isCpu: false,
        gold: solariaGold,
        heroId: solariaHero,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Ironhold Dominion',
        isCpu: cpuOpponent,
        gold: ironholdGold,
        heroId: ironholdHero,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
    },
    winner: null,
    winReason: null,
    nextUnitSeq: 50,
    log: ['Secret Operation initiated!'],
  };
}

/**
 * Act II-A Vanguard Secret: "The Beacon Spire" (18 x 12)
 * Matches the painted Lighthouse Island (x: 52, y: 49) on theater-act2a.jpg:
 * - Sea-ringed island causeway with Ironhold units lined up 2-deep so Percy's Gale Swoop shines!
 */
export function createBeaconSpireState(
  seed = 7504,
  cpuOpponent = true,
  solariaHero: HeroId = 'percy',
  ironholdHero: HeroId = 'vespera'
): GameState {
  const rows = [
    'WWWWWRWWWWWWWRWWWW',
    'WWWH....WW....HWWW',
    'WWH.1s..WW..2i.HWW',
    'WW..S===BB===I..WW',
    'WW.A.===BB===.Q.WW',
    'WWH.1..fWWf..2.HWW',
    'WWWH...vWWv...HWWW',
    'WWWWWW.====.WWWWWW',
    'WWWRWW.v..v.WWWRWW',
    'WWWWWW..uu..WWWWWW',
    'WWWWWRWWWWWWWRWWWW',
    'WWWWWWWWWWWWWWWWWW',
  ];

  const units: Unit[] = [
    {
      id: 'sol-hero',
      type: HERO_DEFS[solariaHero].unitType,
      owner: 'solaria',
      x: 5,
      y: 3,
      hp: 100,
      acted: false,
      heroId: solariaHero,
    },
    { id: 'sol-sky-1', type: 'wind_drakes', owner: 'solaria', x: 4, y: 4, hp: 100, acted: false },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 5, y: 5, hp: 100, acted: false },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 6, y: 4, hp: 100, acted: false },
    { id: 'sol-clr-1', type: 'sun_cleric', owner: 'solaria', x: 4, y: 2, hp: 100, acted: false },

    // Ironhold Causeway Garrison — lined up 2-deep on the bridge causeway for Gale Swoop!
    {
      id: 'irn-hero',
      type: HERO_DEFS[ironholdHero].unitType,
      owner: 'ironhold',
      x: 13,
      y: 3,
      hp: 100,
      acted: false,
      heroId: ironholdHero,
    },
    { id: 'irn-pik-1', type: 'pikemen', owner: 'ironhold', x: 8, y: 3, hp: 100, acted: false },
    { id: 'irn-mag-1', type: 'battle_mage', owner: 'ironhold', x: 9, y: 3, hp: 100, acted: false },
    { id: 'irn-swd-1', type: 'swordsmen', owner: 'ironhold', x: 8, y: 4, hp: 100, acted: false },
    { id: 'irn-bal-1', type: 'ballista', owner: 'ironhold', x: 9, y: 4, hp: 100, acted: false },
    { id: 'irn-sky-1', type: 'wind_drakes', owner: 'ironhold', x: 12, y: 4, hp: 100, acted: false },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 11, y: 7, hp: 100, acted: false },
  ];

  return buildSecretMap(rows, units, seed, cpuOpponent, solariaHero, ironholdHero, 4500, 3500, {
    x: 8,
    y: 9,
    gold: 2500,
  });
}

/**
 * Act II-B Bulwark Secret: "The High Watch Ruin" (12 x 18 — Vertical Cliffside Pass!)
 * Matches the painted Northwest Cliff Ruin (x: 11, y: 15) on theater-act2b.jpg:
 * - Tall vertical mountain-cliff ascent separating Solaria's southern shield-wall from Kael's northern summit camp
 * - Wren's Royal Aegis (-20% dmg & +2 HP/turn on adjacent allies) anchors the ruined watchtower choke-point!
 */
export function createHighWatchRuinState(
  seed = 7505,
  cpuOpponent = true,
  solariaHero: HeroId = 'wren',
  ironholdHero: HeroId = 'kael'
): GameState {
  const rows = [
    'mmm2.I..2mmm', // 0
    'mm..i===i.mm', // 1
    'm.f..=..f..m', // 2
    'm..v.===.v.m', // 3
    'mm.f..=..fmm', // 4
    'm..#..=..#.m', // 5
    'm.f..===.f.m', // 6
    'm..e.=..e..m', // 7
    'mm.#.===.#mm', // 8
    'm.f...=..f.m', // 9
    'm..v.===.v.m', // 10
    'mm.f..=..fmm', // 11
    'm..#.===.#.m', // 12
    'm.f...=..f.m', // 13
    'm..1.===.1.m', // 14
    'mm..s===s.mm', // 15
    'mmm1.S..1mmm', // 16
    'mmmmff..mmmm', // 17
  ];

  const units: Unit[] = [
    {
      id: 'sol-hero',
      type: HERO_DEFS[solariaHero].unitType,
      owner: 'solaria',
      x: 6,
      y: 11,
      hp: 100,
      acted: false,
      heroId: solariaHero,
    },
    // Wounded vanguard standing adjacent to Wren so Royal Aegis heal + -20% mitigation shine immediately!
    { id: 'sol-pik-1', type: 'pikemen', owner: 'solaria', x: 6, y: 10, hp: 70, acted: false },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 5, y: 11, hp: 75, acted: false },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 7, y: 11, hp: 80, acted: false },
    { id: 'sol-bal-1', type: 'ballista', owner: 'solaria', x: 6, y: 12, hp: 100, acted: false },

    // Ironhold Northern Summit Siege Column descending the vertical cliff pass
    {
      id: 'irn-hero',
      type: HERO_DEFS[ironholdHero].unitType,
      owner: 'ironhold',
      x: 5,
      y: 2,
      hp: 100,
      acted: false,
      heroId: ironholdHero,
    },
    { id: 'irn-gol-1', type: 'war_golem', owner: 'ironhold', x: 6, y: 5, hp: 100, acted: false },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 5, y: 6, hp: 100, acted: false },
    { id: 'irn-pik-1', type: 'pikemen', owner: 'ironhold', x: 7, y: 6, hp: 100, acted: false },
    { id: 'irn-swd-1', type: 'swordsmen', owner: 'ironhold', x: 6, y: 8, hp: 100, acted: false },
    { id: 'irn-tre-1', type: 'trebuchet', owner: 'ironhold', x: 6, y: 3, hp: 100, acted: false },
  ];

  return buildSecretMap(rows, units, seed, cpuOpponent, solariaHero, ironholdHero, 4500, 3500, {
    x: 2,
    y: 10,
    gold: 2500,
  });
}

/**
 * Act III-A Vanguard Secret: "The Glacier Basin" (18 x 12)
 * Matches the painted Frozen Mountain Basin (x: 15, y: 31) on theater-act3a.jpg:
 * - Wide alpine basin with staggered Ironhold scouts & outposts built for Tilly's Relentless Charge
 *   (and Twin-Mounted Tilly + Mona!) to chain devastating KOs across the snow!
 */
export function createGlacierBasinState(
  seed = 7506,
  cpuOpponent = true,
  solariaHero: HeroId = 'tilly',
  ironholdHero: HeroId = 'malakor'
): GameState {
  const rows = [
    'mmmmff......ffmmmm',
    'mmff...v..v...ffmm',
    'm..1s.======.i2..m',
    '..S===..ff..===I..',
    '..1..f......f..2..',
    '..s...======...i..',
    '..f..v..ww..v..f..',
    'm...==========...m',
    'mm.f...f..f...f.mm',
    'mmm...v....v...mmm',
    'mmmmff......ffmmmm',
    'mmmmmmffffffmmmmmm',
  ];

  const units: Unit[] = [
    {
      id: 'sol-hero',
      type: HERO_DEFS[solariaHero].unitType,
      owner: 'solaria',
      x: 4,
      y: 3,
      hp: 100,
      acted: false,
      heroId: solariaHero,
    },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 5, y: 5, hp: 100, acted: false },
    { id: 'sol-out-1', type: 'outriders', owner: 'solaria', x: 4, y: 7, hp: 100, acted: false },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 3, y: 4, hp: 100, acted: false },
    { id: 'sol-clr-1', type: 'sun_cleric', owner: 'solaria', x: 3, y: 5, hp: 100, acted: false },

    // Staggered Ironhold Glacier Patrol (some weakened vanguard targets ready for Tilly's KO chain!)
    {
      id: 'irn-hero',
      type: HERO_DEFS[ironholdHero].unitType,
      owner: 'ironhold',
      x: 14,
      y: 3,
      hp: 100,
      acted: false,
      heroId: ironholdHero,
    },
    { id: 'irn-swd-1', type: 'swordsmen', owner: 'ironhold', x: 8, y: 3, hp: 55, acted: false },
    { id: 'irn-mag-1', type: 'battle_mage', owner: 'ironhold', x: 10, y: 4, hp: 70, acted: false },
    { id: 'irn-out-1', type: 'outriders', owner: 'ironhold', x: 9, y: 7, hp: 65, acted: false },
    { id: 'irn-pik-1', type: 'pikemen', owner: 'ironhold', x: 12, y: 5, hp: 100, acted: false },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 12, y: 7, hp: 100, acted: false },
    { id: 'irn-gol-1', type: 'war_golem', owner: 'ironhold', x: 13, y: 5, hp: 100, acted: false },
  ];

  return buildSecretMap(rows, units, seed, cpuOpponent, solariaHero, ironholdHero, 5000, 4000, {
    x: 8,
    y: 6,
    gold: 3000,
  });
}

/**
 * Act III-B Bulwark Secret: "The River-Bend Hamlet" (18 x 12)
 * Matches the painted Sunlit Upper-River Hamlet & Pine Woods (x: 63, y: 37) on theater-act3b.jpg:
 * - S-curving blue river with twin stone bridges separating the sunlit hamlet from eastern pine woods & crags
 * - Showcases Royal Citadel Blessing (+15 starting Valor & +10% stronger Sisterhood Pair Bonds)
 */
export function createRiverWallDockyardState(
  seed = 7507,
  cpuOpponent = true,
  solariaHero: HeroId = 'wren',
  ironholdHero: HeroId = 'malakor'
): GameState {
  const rows = [
    '....1s..~~..ffmmmm',
    '..S===..~~..ff..mm',
    '..1..===BB===i2..m',
    '...s...f~~f..f...m',
    '..v..uu.~~.ff....m',
    '....====~~====.i..',
    '....f...BB...f..2.',
    '..1.....~~..ff..I.',
    '..s..v..~~..v..===',
    '....f...~~..ff...2',
    '.....f..~~...ffmmm',
    '........~~..ffmmmm',
  ];

  const units: Unit[] = [
    {
      id: 'sol-hero',
      type: HERO_DEFS[solariaHero].unitType,
      owner: 'solaria',
      x: 4,
      y: 2,
      hp: 100,
      acted: false,
      heroId: solariaHero,
    },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 5, y: 5, hp: 100, acted: false },
    { id: 'sol-pik-1', type: 'pikemen', owner: 'solaria', x: 6, y: 2, hp: 100, acted: false },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 6, y: 6, hp: 100, acted: false },
    { id: 'sol-clr-1', type: 'sun_cleric', owner: 'solaria', x: 4, y: 4, hp: 100, acted: false },

    // Ironhold Northern Flanking Detachment in the pine woods & crags
    {
      id: 'irn-hero',
      type: HERO_DEFS[ironholdHero].unitType,
      owner: 'ironhold',
      x: 15,
      y: 7,
      hp: 100,
      acted: false,
      heroId: ironholdHero,
    },
    { id: 'irn-gol-1', type: 'war_golem', owner: 'ironhold', x: 11, y: 2, hp: 100, acted: false },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 11, y: 6, hp: 100, acted: false },
    { id: 'irn-pik-1', type: 'pikemen', owner: 'ironhold', x: 12, y: 5, hp: 100, acted: false },
    { id: 'irn-mag-1', type: 'battle_mage', owner: 'ironhold', x: 13, y: 2, hp: 100, acted: false },
    { id: 'irn-bal-1', type: 'ballista', owner: 'ironhold', x: 13, y: 6, hp: 100, acted: false },
  ];

  return buildSecretMap(rows, units, seed, cpuOpponent, solariaHero, ironholdHero, 5500, 4500, {
    x: 2,
    y: 4,
    gold: 3000,
  });
}
