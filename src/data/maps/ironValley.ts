import { MAX_CAPTURE_POINTS, MAX_GATE_HP } from '@/data/terrain';
import type { GameState, RealmId, TerrainType, Tile, Unit } from '@/engine/types';

/**
 * Map 2: "Iron Valley" (26 x 18)
 *
 * A sprawling medieval valley designed for camera pan/zoom and minimap navigation:
 * - Kingdom of Solaria (West) vs. Ironhold Empire (East)
 * - Winding river with 3 Stone Bridges (North, Center, South)
 * - Central valley with neutral Villages & 2 contested forward Barracks
 * - Ironhold Fortress Wall with North & South Castle Gates guarding the eastern keep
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
  'g': { terrain: 'gate', owner: 'solaria' },
  'v': { terrain: 'village' },
  'b': { terrain: 'barracks' },
  'S': { terrain: 'citadel', owner: 'solaria' },
  's': { terrain: 'barracks', owner: 'solaria' },
  '1': { terrain: 'village', owner: 'solaria' },
  'I': { terrain: 'citadel', owner: 'ironhold' },
  'i': { terrain: 'barracks', owner: 'ironhold' },
  '2': { terrain: 'village', owner: 'ironhold' },
};

// 26 columns x 18 rows — Clean Twin-River Crossroads
// Vertical river down col 12; Horizontal river across row 8; 4 cleanly aligned road bridges!
// Solaria starts South-West (bottom-left); Ironhold starts North-East (top-right).
const MAP_ROWS: string[] = [
  'mmmmff......~.....f.2.i.I.',
  'mmm.v.......~.....f...===.',
  'mm..f..v....~.......2.=..2',
  'm....=======B=======..i...',
  '.....=......~......=..#G##',
  '.....=..f...~..v...=..#...',
  '...v.=......~......=..#..f',
  '.....=....b.~..f...=..#...',
  '~~~~~B~~~~~~~~~~~~~B~~~~~~',
  '.....=......~..b...=......',
  '...f.=..v...~......=..v...',
  '....#=......~...f..=......',
  '....#=..f...~......=......',
  '##g##=......~......=......',
  '....s..=====B=======..f..m',
  '.1..=..1....~.....v...f.mm',
  '..===...f...~.......v..mmm',
  '.S..s.1.f...~.....ffmmmmmm',
];

export function createIronValleyState(seed = 20261130, cpuOpponent = true): GameState {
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

  const units: Unit[] = [
    // Kingdom of Solaria (South-West Keep)
    {
      id: 'sol-hero',
      type: 'hero_paladin',
      owner: 'solaria',
      x: 4,
      y: 15,
      hp: 100,
      acted: false,
      heroId: 'tilly',
    },
    { id: 'sol-knt-1', type: 'knights', owner: 'solaria', x: 6, y: 14, hp: 100, acted: false },
    { id: 'sol-knt-2', type: 'knights', owner: 'solaria', x: 3, y: 12, hp: 100, acted: false },
    { id: 'sol-swd-1', type: 'swordsmen', owner: 'solaria', x: 8, y: 14, hp: 100, acted: false },
    { id: 'sol-swd-2', type: 'swordsmen', owner: 'solaria', x: 5, y: 12, hp: 100, acted: false },
    { id: 'sol-pik-1', type: 'pikemen', owner: 'solaria', x: 6, y: 15, hp: 100, acted: false },
    { id: 'sol-bal-1', type: 'ballista', owner: 'solaria', x: 3, y: 16, hp: 100, acted: false },
    { id: 'sol-mag-1', type: 'battle_mage', owner: 'solaria', x: 5, y: 16, hp: 100, acted: false },
    { id: 'sol-out-1', type: 'outriders', owner: 'solaria', x: 9, y: 14, hp: 100, acted: false },

    // Ironhold Empire (North-East Keep)
    {
      id: 'irn-hero',
      type: 'hero_warlord',
      owner: 'ironhold',
      x: 21,
      y: 2,
      hp: 100,
      acted: false,
      heroId: 'garrick',
    },
    { id: 'irn-knt-1', type: 'knights', owner: 'ironhold', x: 19, y: 3, hp: 100, acted: false },
    { id: 'irn-knt-2', type: 'knights', owner: 'ironhold', x: 21, y: 5, hp: 100, acted: false },
    { id: 'irn-swd-1', type: 'swordsmen', owner: 'ironhold', x: 17, y: 3, hp: 100, acted: false },
    { id: 'irn-swd-2', type: 'swordsmen', owner: 'ironhold', x: 20, y: 5, hp: 100, acted: false },
    { id: 'irn-pik-1', type: 'pikemen', owner: 'ironhold', x: 19, y: 2, hp: 100, acted: false },
    { id: 'irn-bal-1', type: 'ballista', owner: 'ironhold', x: 22, y: 1, hp: 100, acted: false },
    { id: 'irn-mag-1', type: 'battle_mage', owner: 'ironhold', x: 20, y: 1, hp: 100, acted: false },
    { id: 'irn-out-1', type: 'outriders', owner: 'ironhold', x: 16, y: 3, hp: 100, acted: false },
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
        heroId: 'tilly',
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
    log: [
      'Battle of Iron Valley (26×18) begins! Drag or use WASD/Arrows to pan, scroll to zoom, or click the Minimap.',
    ],
  };
}
