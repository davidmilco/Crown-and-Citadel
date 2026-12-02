import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import type { GameState, HeroId, RealmId, TerrainType, Tile, Unit } from '@/engine/types';

/**
 * Act I Secret Map: "The Timber-Keep Trail" (18 x 12)
 * Matches the painted Eastern River-Bend Keep (x: 83, y: 59) on theater-act1.jpg:
 * - Winding river bend with two stone bridges flanked by dense timberlands
 * - Hidden Ironhold stone outpost behind a fortified Castle Gate in the east
 * - Designed to showcase Mona's Arcane Ride-Along (200 HP Tandem Mount)
 */
const LEGEND: Record<string, { terrain: TerrainType; owner?: RealmId }> = {
  '.': { terrain: 'plains' },
  'f': { terrain: 'woods' },
  'm': { terrain: 'mountain' },
  '=': { terrain: 'road' },
  '~': { terrain: 'river' },
  'B': { terrain: 'bridge' },
  '#': { terrain: 'wall' },
  'G': { terrain: 'gate', owner: 'ironhold' },
  'v': { terrain: 'village' },
  'b': { terrain: 'barracks' },
  'S': { terrain: 'citadel', owner: 'solaria' },
  's': { terrain: 'barracks', owner: 'solaria' },
  '1': { terrain: 'village', owner: 'solaria' },
  'I': { terrain: 'citadel', owner: 'ironhold' },
  'i': { terrain: 'barracks', owner: 'ironhold' },
  '2': { terrain: 'village', owner: 'ironhold' },
};

const MAP_ROWS: string[] = [
  'mmfff....~..ffmmmm',
  'mff...v..~...f..2m',
  'f...====.B.====#i.',
  '....=..f.~..f..#..',
  '1===...f.~..v..G=I',
  'S..s...b.~.....#..',
  '1..=..ff.~..f..#2.',
  'f..=====.B.====#i.',
  'ff....v..~...f..ff',
  'mff..ff..~..ff..mm',
  'mmff.....~....fmmm',
  'mmmffffff~fffmmmmm',
];

export function createTimberKeepTrailState(
  seed = 7501,
  cpuOpponent = true,
  solariaHero: HeroId = 'mona',
  ironholdHero: HeroId = 'garrick'
): GameState {
  const height = MAP_ROWS.length;
  const width = MAP_ROWS[0].length;

  const tiles: Tile[][] = MAP_ROWS.map((row, y) =>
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
        entry.terrain === 'barracks'
      ) {
        tile.capturePoints = MAX_CAPTURE_POINTS;
      }
      if (entry.terrain === 'gate') {
        tile.gateHp = MAX_GATE_HP;
      }
      return tile;
    })
  );

  // Supply cache hidden in the eastern forest bend
  tiles[1][12].supplyGold = 2500;

  const units: Unit[] = [
    // Solaria Pursuit Squad (Mona + partner Sister spawned by startMission!)
    {
      id: 'sol-hero',
      type: 'hero_stormmage',
      owner: 'solaria',
      x: 2,
      y: 4,
      hp: 100,
      acted: false,
      heroId: solariaHero,
    },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 3, y: 3, hp: 100, acted: false },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 4, y: 4, hp: 100, acted: false },
    { id: 'sol-pik-1', type: 'pikemen', owner: 'solaria', x: 3, y: 6, hp: 100, acted: false },
    { id: 'sol-clr-1', type: 'sun_cleric', owner: 'solaria', x: 2, y: 6, hp: 100, acted: false },

    // Ironhold Hidden Timber-Keep Garrison
    {
      id: 'irn-hero',
      type: 'hero_warlord',
      owner: 'ironhold',
      x: 15,
      y: 4,
      hp: 100,
      acted: false,
      heroId: ironholdHero,
    },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 11, y: 2, hp: 100, acted: false },
    { id: 'irn-swd-1', type: 'swordsmen', owner: 'ironhold', x: 11, y: 7, hp: 100, acted: false },
    { id: 'irn-pik-1', type: 'pikemen', owner: 'ironhold', x: 13, y: 4, hp: 100, acted: false },
    { id: 'irn-bal-1', type: 'ballista', owner: 'ironhold', x: 14, y: 3, hp: 100, acted: false },
    { id: 'irn-mag-1', type: 'battle_mage', owner: 'ironhold', x: 13, y: 7, hp: 100, acted: false },
  ];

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
        gold: 3000,
        isCpu: false,
        heroId: solariaHero,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
        unlockedMasteries: ['mona_ride_along'],
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Ironhold Dominion',
        gold: 3000,
        isCpu: cpuOpponent,
        heroId: ironholdHero,
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
    },
    winner: null,
    winReason: null,
    nextUnitSeq: 40,
    log: [
      'Secret Trial: The Timber-Keep Trail! Mount Mona onto your partner Sister for 200 HP & Double Strike!',
    ],
  };
}
