import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import type { GameState, RealmId, TerrainType, Tile, Unit } from '@/engine/types';

/**
 * Map 4: "Sunspire Pass" (18 x 12)
 *
 * A dramatic mountain-pass siege with twin fortified gatehouses and high-altitude Aeries.
 * Foot troops & Gryphons can flank over the peaks while Knights & Trebuchets contest the passes!
 */

const LEGEND: Record<string, { terrain: TerrainType; owner?: RealmId }> = {
  '.': { terrain: 'plains' },
  'f': { terrain: 'woods' },
  'm': { terrain: 'mountain' },
  '=': { terrain: 'road' },
  '#': { terrain: 'wall' },
  'g': { terrain: 'gate', owner: 'solaria' },
  'G': { terrain: 'gate', owner: 'ironhold' },
  'v': { terrain: 'village' },
  'S': { terrain: 'citadel', owner: 'solaria' },
  's': { terrain: 'barracks', owner: 'solaria' },
  'A': { terrain: 'aerie', owner: 'solaria' },
  '1': { terrain: 'village', owner: 'solaria' },
  'I': { terrain: 'citadel', owner: 'ironhold' },
  'i': { terrain: 'barracks', owner: 'ironhold' },
  'E': { terrain: 'aerie', owner: 'ironhold' },
  '2': { terrain: 'village', owner: 'ironhold' },
};

// 18 columns x 12 rows
const MAP_ROWS: string[] = [
  'mmf..mmmmmmmm..fmm',
  '1.A..mm.vv.mm..E.2',
  '.s===#..ff..#===i.',
  'S===.g======G.===I',
  '.1...#..mm..#...2.',
  '..f..m.vmmv.m..f..',
  '..f..m.vmmv.m..f..',
  '.1...#..mm..#...2.',
  '.s===g======G===i.',
  '..===#..ff..#===..',
  '1....mm.vv.mm....2',
  'mmf..mmmmmmmm..fmm',
];

export function createSunspirePassState(seed = 20261202, cpuOpponent = true): GameState {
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
        entry.terrain === 'barracks' ||
        entry.terrain === 'aerie'
      ) {
        tile.capturePoints = MAX_CAPTURE_POINTS;
      }
      if (entry.terrain === 'gate') {
        tile.gateHp = MAX_GATE_HP;
      }
      return tile;
    })
  );

  const units: Unit[] = [
    // Solaria (West)
    {
      id: 'sol-hero',
      type: 'hero_gryphon',
      owner: 'solaria',
      x: 3,
      y: 3,
      hp: 100,
      acted: false,
      heroId: 'percy',
    },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 4, y: 3, hp: 100, acted: false },
    { id: 'sol-pik-1', type: 'pikemen', owner: 'solaria', x: 4, y: 8, hp: 100, acted: false },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 6, y: 3, hp: 100, acted: false },
    { id: 'sol-swd-2', type: 'swordsmen', owner: 'solaria', x: 6, y: 8, hp: 100, acted: false },
    { id: 'sol-trb-1', type: 'trebuchet', owner: 'solaria', x: 2, y: 6, hp: 100, acted: false },
    { id: 'sol-gry-1', type: 'gryphon_riders', owner: 'solaria', x: 3, y: 1, hp: 100, acted: false },
    { id: 'sol-mag-1', type: 'battle_mage', owner: 'solaria', x: 3, y: 8, hp: 100, acted: false },

    // Ironhold (East)
    {
      id: 'irn-hero',
      type: 'hero_warlord',
      owner: 'ironhold',
      x: 14,
      y: 3,
      hp: 100,
      acted: false,
      heroId: 'garrick',
    },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 13, y: 3, hp: 100, acted: false },
    { id: 'irn-pik-1', type: 'pikemen', owner: 'ironhold', x: 13, y: 8, hp: 100, acted: false },
    { id: 'irn-swd-1', type: 'swordsmen', owner: 'ironhold', x: 11, y: 3, hp: 100, acted: false },
    { id: 'irn-swd-2', type: 'swordsmen', owner: 'ironhold', x: 11, y: 8, hp: 100, acted: false },
    { id: 'irn-trb-1', type: 'trebuchet', owner: 'ironhold', x: 15, y: 6, hp: 100, acted: false },
    { id: 'irn-gry-1', type: 'gryphon_riders', owner: 'ironhold', x: 14, y: 1, hp: 100, acted: false },
    { id: 'irn-mag-1', type: 'battle_mage', owner: 'ironhold', x: 14, y: 8, hp: 100, acted: false },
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
        isCpu: false,
        gold: 5000,
        heroId: 'percy',
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
      ironhold: {
        realm: 'ironhold',
        name: 'Ironhold Empire',
        isCpu: cpuOpponent,
        gold: 5000,
        heroId: 'garrick',
        valor: 0,
        heroPowerActive: false,
        heroCooldown: 0,
      },
    },
    winner: null,
    winReason: null,
    nextUnitSeq: 1,
    log: ['Battle of Sunspire Pass (18×12) begins! Break the mountain passes or flank with Gryphons.'],
  };
}
